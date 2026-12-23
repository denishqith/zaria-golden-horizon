export const MIN_TOPUP = 1000;

export function validateTopup(amountText: string, digits: string, pending: { amount: number; transaction_last_6_digits: string; status: string }[]) {
  const amount = Number(amountText);
  const amountError = amountText && (!Number.isSafeInteger(amount) || amount < MIN_TOPUP) ? "Minimum top-up is 1,000 Ks. Enter a whole-Kyat amount." : undefined;
  const digitsError = digits && !/^\d{6}$/.test(digits) ? "Enter exactly the last 6 digits of your transaction ID." : undefined;
  const duplicate = pending.some(t => t.status === "Pending" && Number(t.amount) === amount && t.transaction_last_6_digits === digits);
  return { amount, amountError, digitsError, duplicate, canSubmit: !!amountText && !amountError && /^\d{6}$/.test(digits) && !duplicate };
}