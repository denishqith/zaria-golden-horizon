import { serviceCharge, type PricedService } from "@/lib/pricing";

export const INSUFFICIENT_BALANCE = "Balance မလောက်ပါ။ ကျေးဇူးပြုပြီး အရင် Top up လုပ်ပါ။";

export function validateOrder(service: PricedService | undefined, quantityText: string, balance: number | undefined) {
  const quantity = Number(quantityText);
  let quantityError: string | undefined;
  if (service && quantityText !== "") {
    if (!Number.isSafeInteger(quantity)) quantityError = "Quantity must be a whole number.";
    else if (quantity < service.min_order) quantityError = `Minimum quantity is ${service.min_order.toLocaleString("en-US")}.`;
    else if (quantity > service.max_order) quantityError = `Maximum quantity is ${service.max_order.toLocaleString("en-US")}.`;
  }
  const quantityValid = !!service && quantityText !== "" && !quantityError;
  const charge = service && Number.isFinite(quantity) ? serviceCharge(quantity, service) : 0;
  const insufficientBalance = balance !== undefined && (balance <= 0 || (quantityValid && charge > balance));
  const totalError = quantityValid && charge < 1 ? "Order total must be at least 1 Ks. Please increase the quantity." : undefined;
  return { quantity, quantityError, quantityValid, charge, insufficientBalance, totalError,
    canSubmit: quantityValid && !totalError && balance !== undefined && !insufficientBalance };
}