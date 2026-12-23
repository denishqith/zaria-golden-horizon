type Submission = { api_order_id: string | null; provider_submission_status: string | null; status: string; refunded_at?: string | null };

export function orderDisplayStatus(order: Submission): string {
  if (order.refunded_at || order.status === "Refunded") return "Refunded";
  if (order.provider_submission_status === "Needs review" || order.status === "Needs review") return "Needs review";
  return order.status;
}

export function orderSubmissionMessage(order: Submission): string | undefined {
  if (order.status === "Refunded" || order.refunded_at) return "Provider rejected the order. The order charge was returned to your wallet.";
  if (order.provider_submission_status === "Needs review" || order.status === "Needs review") return "Provider submission needs review. No automatic refund has been made; contact support before ordering again.";
  if (order.status === "Pending" && !order.api_order_id && order.provider_submission_status === "Submitting") return "Provider confirmation is pending. Do not place the same order again.";
  if (order.status === "Pending" && !order.api_order_id && order.provider_submission_status === "Reserved") return "Order reserved; provider submission is pending. Do not place the same order again.";
  if (!order.api_order_id) return "No provider ID is recorded. Contact support to confirm this order's handling.";
  return undefined;
}