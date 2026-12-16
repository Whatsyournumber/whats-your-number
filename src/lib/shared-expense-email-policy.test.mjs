import { describe, expect, it } from "bun:test";

import {
  remainingSharedExpenseEmails,
  SHARED_EXPENSE_EMAIL_DAILY_LIMIT,
} from "./shared-expense-email-policy";

describe("avisos de gastos compartidos", () => {
  it("permite avisar a un contacto nuevo", () => {
    expect(remainingSharedExpenseEmails(0)).toBe(SHARED_EXPENSE_EMAIL_DAILY_LIMIT);
  });

  it("limita los avisos a 20 destinatarios en 24 horas", () => {
    expect(remainingSharedExpenseEmails(19)).toBe(1);
    expect(remainingSharedExpenseEmails(20)).toBe(0);
    expect(remainingSharedExpenseEmails(25)).toBe(0);
  });

  it("no envía si no puede comprobar el límite", () => {
    expect(remainingSharedExpenseEmails(null)).toBe(0);
    expect(remainingSharedExpenseEmails(-1)).toBe(0);
    expect(remainingSharedExpenseEmails(Number.NaN)).toBe(0);
  });
});
