import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { remainingSharedExpenseEmails } from "@/lib/shared-expense-email-policy";

/** Avisa por correo a la otra persona de un gasto compartido que creó quien llama. */
export const notifySharedExpense = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ expenseId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: exp } = await supabase
      .from("shared_expenses")
      .select("id, created_by, payer_id, total, currency, category, merchant, split_mode, receipt_items")
      .eq("id", data.expenseId)
      .maybeSingle();
    if (!exp || exp.created_by !== userId) throw new Error("Forbidden");

    const { error: recoveryError } = await supabase.rpc("recover_shared_links");
    if (recoveryError) throw new Error(recoveryError.message);

    const { data: parts } = await supabase
      .from("shared_expense_participants")
      .select("user_id, display_name, share_amount, transaction_id")
      .eq("expense_id", exp.id);
    const me = parts?.find((p) => p.user_id === userId);
    const others = parts?.filter((p) => p.user_id !== userId) ?? [];
    if (!others.length) return { sent: false };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // New partners must receive the first notice too. Cap rolling 24-hour recipients
    // so the feature cannot be used as an unrestricted email relay.
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count: recentRecipientCount, error: recipientCountError } = await supabaseAdmin
      .from("shared_expense_participants")
      .select("id, shared_expenses!inner(created_by, created_at)", { count: "exact", head: true })
      .eq("shared_expenses.created_by", userId)
      .gte("shared_expenses.created_at", since)
      .neq("expense_id", exp.id)
      .neq("user_id", userId);
    let emailAllowance = recipientCountError ? 0 : remainingSharedExpenseEmails(recentRecipientCount);

    let sent = false;
    for (const other of others) {
    // Legacy creation still needs synchronization; group creation already has every linked transaction.
    const { data: exp2 } = await supabase.from("shared_expenses").select("tx_date").eq("id", exp.id).single();
    let { data: st } = await supabaseAdmin
      .from("statements").select("id").eq("user_id", other.user_id).eq("storage_path", "manual").limit(1).maybeSingle();
    if (!st) {
      const created = await supabaseAdmin.from("statements").insert({
        user_id: other.user_id, file_name: "Gastos manuales", file_type: "manual", file_size: 0, storage_path: "manual", status: "processed",
      }).select("id").single();
      if (created.error) throw new Error(created.error.message);
      st = created.data;
    }
    const split = String(exp.split_mode).split("/").reverse().join("/");
    // Mismo formato que la bandeja: productos del ticket y marca "owed" si pagó quien creó el gasto.
    const { sharedReceiptDescription } = await import("@/lib/receipt-insights");
    const items = Array.isArray(exp.receipt_items) ? (exp.receipt_items as unknown as import("@/lib/receipt-insights").ReceiptItem[]) : [];
    const share = Number(other.share_amount) || 0;
    const base = sharedReceiptDescription(split, me?.display_name ?? "", items);
    const description = exp.payer_id !== other.user_id && share > 0
      ? base.replace(/(\|wyn-receipt:|$)/, "|owed$1")
      : base;
    const debtToOther = share === 0 && exp.payer_id === other.user_id;
    const { withSharedExpenseId } = await import("@/lib/shared-transaction-link");
    if (!st) throw new Error("Manual statement could not be created");
    if (!other.transaction_id) {
    const ins = await supabaseAdmin.from("imported_transactions").insert({
      user_id: other.user_id, statement_id: st.id, tx_date: exp2?.tx_date ?? null,
      merchant: exp.merchant || exp.category, description: withSharedExpenseId(description, exp.id),
      amount: debtToOther ? Math.abs(Number(exp.total)) : -Math.abs(share), currency: exp.currency, category: exp.category,
    });
    if (ins.error) throw new Error(ins.error.message);
    }
    await supabaseAdmin.from("shared_expense_participants").update({ status: "accepted" })
      .eq("expense_id", exp.id).eq("user_id", other.user_id);
    const { data: prof } = await supabaseAdmin.from("profiles").select("email, full_name").eq("id", other.user_id).maybeSingle();
    if (!prof?.email || emailAllowance <= 0) continue;
    emailAllowance -= 1;

    const money = (v: number) =>
      new Intl.NumberFormat("es-ES", { style: "currency", currency: exp.currency || "USD" }).format(Number(v));
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    const result = await sendTemplateEmail("shared-expense", prof.email, {
      idempotencyKey: `shared-expense-${exp.id}-${other.user_id}`,
      templateData: {
        fromName: me?.display_name ?? "",
        toName: (prof.full_name ?? "").split(" ")[0],
        concept: exp.merchant || exp.category,
        total: money(exp.total),
        share: money(other.share_amount),
        split: exp.split_mode,
      },
    });
    sent ||= result.sent;
    }
    return { sent, synced: true };
  });

/** Removes both sides of a shared entry before emailing the other participant. */
export const deleteSharedExpense = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ transactionId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    // The checked database function validates membership and deletes both entries atomically.
    const { data: rows, error: deletionError } = await context.supabase.rpc("delete_shared_expense", { _transaction_id: data.transactionId });
    if (deletionError) throw new Error(deletionError.message);
    if (!rows?.length) throw new Error("Shared expense not found");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    for (const deleted of rows) {
    const { data: profile } = await supabaseAdmin.from("profiles").select("email, full_name").eq("id", deleted.other_user_id).maybeSingle();
    if (profile?.email) {
      const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
      try {
        await sendTemplateEmail("shared-expense-deleted", profile.email, {
          idempotencyKey: `shared-expense-deleted-${deleted.deleted_expense_id}-${deleted.other_user_id}`,
          templateData: {
            fromName: deleted.actor_name ?? "",
            toName: (profile.full_name ?? "").split(" ")[0],
            concept: deleted.concept,
          },
        });
      } catch (error) {
        console.error("Shared expense deletion email failed", error);
      }
    }
    }
    return { deleted: true };
  });
