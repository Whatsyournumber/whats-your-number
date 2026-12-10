import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const schema = z.object({
  lang: z.enum(["es", "en"]),
  currency: z.string(),
  riskLevel: z.string(),
  metrics: z.array(z.object({ label: z.string(), value: z.string() })),
  buckets: z.array(z.object({ label: z.string(), current: z.number(), target: z.number() })),
  totalValue: z.number(),
  annualGain: z.number(),
  topPosition: z.object({ name: z.string(), pct: z.number() }).nullable().default(null),
});

export const getPortfolioInsight = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => schema.parse(data))
  .handler(async ({ data, context }) => {
    // Investor-tier feature: enforce the plan on the server, not only in the UI.
    const { requireTier } = await import("./entitlements.server");
    await requireTier(context.supabase as never, context.userId, "live", "investor");
    const { generatePortfolioInsight } = await import("./portfolio-ai.server");
    return await generatePortfolioInsight(data);
  });
