import kbzpay from "@/assets/kbzpay-logo.jpg";
import wavepay from "@/assets/wavepay-logo.jpg";
import { cn } from "@/lib/utils";

export function PaymentLogo({ method, className }: { method: "KBZPay" | "WavePay"; className?: string }) {
  return <img src={method === "KBZPay" ? kbzpay : wavepay} alt={`${method} logo`} width={40} height={40} className={cn("size-10 shrink-0 rounded-lg object-contain", className)} />;
}
