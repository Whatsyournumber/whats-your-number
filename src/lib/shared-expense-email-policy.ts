export const SHARED_EXPENSE_EMAIL_DAILY_LIMIT = 20;

/** Fail closed when the recent-recipient count is unavailable or invalid. */
export function remainingSharedExpenseEmails(recentRecipientCount: number | null) {
  if (
    recentRecipientCount === null ||
    !Number.isFinite(recentRecipientCount) ||
    recentRecipientCount < 0
  ) {
    return 0;
  }
  return Math.max(0, SHARED_EXPENSE_EMAIL_DAILY_LIMIT - Math.floor(recentRecipientCount));
}
