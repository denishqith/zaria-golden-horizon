import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { ArrowLeft, Bot } from "lucide-react";
import { AiSupportChat } from "@/components/AiSupportWidget";

export const Route = createFileRoute("/ai-support")({
  head: () => ({
    meta: [
      { title: "AI Support — ZARIA" },
      { name: "description", content: "ZARIA AI Support — top up, order တင်နည်း၊ service ဈေးနှုန်း မေးနိုင်ပါတယ်။" },
    ],
  }),
  component: Page,
});

function Page() {
  const router = useRouter();
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col px-4 pb-28 pt-4 sm:px-5 sm:pb-10" style={{ height: "calc(100dvh - 7.5rem)" }}>
      <div className="mb-3 flex items-center gap-3">
        <button
          type="button"
          aria-label="Back"
          onClick={() => {
            if (window.history.length > 1) router.history.back();
            else router.navigate({ to: "/" });
          }}
          className="flex size-11 shrink-0 items-center justify-center rounded-full border border-blue-100 bg-white text-slate-700 shadow-sm transition hover:bg-blue-50 active:scale-95 dark:border-white/10 dark:bg-slate-900 dark:text-slate-100"
        >
          <ArrowLeft className="size-5" />
        </button>
        <span className="relative flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-white shadow-lg shadow-blue-500/30">
          <Bot className="size-6" />
          <span className="absolute -right-0.5 -top-0.5 size-3 rounded-full border-2 border-white bg-emerald-400" />
        </span>
        <div className="min-w-0">
          <h1 className="text-lg font-extrabold leading-[1.5]">ZARIA AI Support</h1>
          <p className="text-sm leading-[1.7] text-muted-foreground">24/7 · မြန်မာ / English</p>
        </div>
        <Link to="/" className="ml-auto shrink-0 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold leading-[1.7] text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
          Homepage
        </Link>
      </div>
      <AiSupportChat />
    </main>
  );
}
