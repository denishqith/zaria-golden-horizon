import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISS_KEY = "zaria-pwa-install-dismissed";

/** Burmese "install as app" hint. Hidden when already installed (standalone)
 *  or after the user dismisses it. */
export function PwaInstallBanner() {
  const [visible, setVisible] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as { standalone?: boolean }).standalone === true;
    if (standalone) return;
    try {
      if (localStorage.getItem(DISMISS_KEY)) return;
    } catch {
      /* storage unavailable — still show once */
    }
    const ua = window.navigator.userAgent;
    const ios = /iphone|ipad|ipod/i.test(ua);
    setIsIos(ios);
    if (ios) setVisible(true);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
      setVisible(true);
    };
    const onInstalled = () => setVisible(false);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
  };

  const install = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice.catch(() => null);
    if (choice?.outcome === "accepted") setVisible(false);
    setInstallPrompt(null);
  };

  return (
    <div className="fixed inset-x-3 bottom-24 z-40 mx-auto max-w-md rounded-3xl border border-white/70 bg-white/95 p-4 shadow-2xl shadow-blue-900/15 backdrop-blur-xl sm:bottom-6 dark:border-white/10 dark:bg-slate-900/95">
      <button
        type="button"
        onClick={dismiss}
        aria-label="ပိတ်မယ်"
        className="absolute right-3 top-3 rounded-full p-1 text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200"
      >
        <X className="size-4" />
      </button>
      <div className="flex items-start gap-3 pr-6">
        <img src="/icons/icon-192.png" alt="" className="size-11 shrink-0 rounded-2xl" />
        <div className="min-w-0">
          <p className="text-sm font-bold text-slate-900 dark:text-white">ZARIA ကို App လို သုံးပါ</p>
          {isIos ? (
            <p className="mt-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
              အောက်က <Share className="inline size-3.5 align-[-2px]" /> Share ခလုတ်ကို နှိပ်ပြီး{" "}
              <strong>Add to Home Screen</strong> → <strong>Add</strong> ကို ရွေးပါ။
            </p>
          ) : (
            <p className="mt-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
              ဖုန်း Home Screen မှာ App လို ထည့်ထားရင် နောက်တစ်ခါ မြန်မြန် ဖွင့်လို့ ရပါတယ်။
            </p>
          )}
          {!isIos && installPrompt && (
            <button
              type="button"
              onClick={install}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition active:scale-95"
            >
              <Download className="size-4" /> App ထည့်မယ်
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
