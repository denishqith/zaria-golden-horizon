import { LayoutGrid } from "lucide-react";
import { siTiktok, siFacebook, siInstagram, siYoutube, siTelegram } from "simple-icons";
import { matchesPlatform, PLATFORMS, type Platform } from "@/lib/pricing";
import { cn } from "@/lib/utils";

const icons = { TikTok: siTiktok, Facebook: siFacebook, Instagram: siInstagram, YouTube: siYoutube, Telegram: siTelegram };
const tones = { All: "platform-all", TikTok: "platform-tiktok", Facebook: "platform-facebook", Instagram: "platform-instagram", YouTube: "platform-youtube", Telegram: "platform-telegram", Other: "platform-all" };

export function platformForService(text: string): Platform {
  return PLATFORMS.find((platform) => platform !== "All" && platform !== "Other" && matchesPlatform(text, platform)) ?? "Other";
}

export function PlatformLogo({ platform, className }: { platform: Platform; className?: string }) {
  const icon = platform === "All" || platform === "Other" ? undefined : icons[platform];
  return (
    <span aria-hidden="true" className={cn("platform-logo inline-flex size-10 shrink-0 items-center justify-center rounded-xl", tones[platform], className)}>
      {icon ? (
        platform === "TikTok" ? (
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
            <path d={icon.path} fill="#25f4ee" transform="translate(-0.7 0.5)" />
            <path d={icon.path} fill="#fe2c55" transform="translate(0.7 -0.5)" />
            <path d={icon.path} fill="#fff" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="size-5" fill="#fff"><path d={icon.path} /></svg>
        )
      ) : <LayoutGrid className="size-5" />}
    </span>
  );
}