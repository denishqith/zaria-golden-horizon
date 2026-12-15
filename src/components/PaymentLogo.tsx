import kbzpay from "@/assets/kbzpay-logo.jpg.asset.json";
import wavepay from "@/assets/wavepay-logo.jpg.asset.json";

export function PaymentLogo({ method }: { method: "KBZPay" | "WavePay" }) {
  return <img src={method === "KBZPay" ? kbzpay.url : wavepay.url} alt={`${method} logo`} width={40} height={40} className="size-10 shrink-0 rounded-lg object-contain" />;
}