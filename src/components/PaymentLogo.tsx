import kbzpay from "@/assets/kbzpay-logo.jpg";
import wavepay from "@/assets/wavepay-logo.jpg";

export function PaymentLogo({ method }: { method: "KBZPay" | "WavePay" }) {
  return <img src={method === "KBZPay" ? kbzpay : wavepay} alt={`${method} logo`} width={40} height={40} className="size-10 shrink-0 rounded-lg object-contain" />;
}
