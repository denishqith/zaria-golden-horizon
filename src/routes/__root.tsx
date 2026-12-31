import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  useHydrated,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { Suspense, useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { supabase } from "@/integrations/supabase/client";
import { Toaster } from "@/components/ui/sonner";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { PageSkeleton } from "@/components/LoadingSkeleton";
import { useReveal } from "@/hooks/use-reveal";
import { MotionEffects } from "@/components/MotionEffects";
import { AiSupportWidget } from "@/components/AiSupportWidget";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { PwaInstallBanner } from "@/components/PwaInstallBanner";
import { APPEARANCE_INIT_SCRIPT } from "@/components/AppearanceMenu";
import { initLanguageTranslator, LANGUAGE_INIT_SCRIPT } from "@/lib/language";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl text-foreground">404</h1>
        <h2 className="mt-4 text-xl text-foreground">Page not found · စာမျက်နှာ မတွေ့ပါ</h2>
        <p className="mt-2 text-sm text-muted-foreground">The page you're looking for doesn't exist or has been moved.</p>
        <div className="mt-6">
          <Link to="/" className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-2xl text-foreground">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">Something went wrong on our end. You can try refreshing or head back home.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Try again
          </button>
          <a href="/" className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-accent">
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Zaria — Social growth for Myanmar creators" },
      { name: "description", content: "Zaria is a calm, trustworthy SMM panel for followers, likes and views across TikTok, Facebook, Instagram and Telegram." },
      { property: "og:title", content: "Zaria — Social growth for Myanmar creators" },
      { property: "og:description", content: "Followers, likes and views for TikTok, Facebook, Instagram and Telegram. Pay with KBZPay or WavePay." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "ZARIA — Myanmar SMM" },
      { name: "twitter:description", content: "TikTok, Facebook, Instagram, Telegram service များ — KBZPay / WavePay" },
      { name: "twitter:image", content: "https://zariaboostmm.pages.dev/og-image.png" },
      { name: "theme-color", content: "#1d6fe0" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "apple-mobile-web-app-title", content: "ZARIA" },
      { property: "og:image", content: "https://zariaboostmm.pages.dev/og-image.png" },
      { property: "og:url", content: "https://zariaboostmm.pages.dev/" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "icon", href: "/favicon.ico" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "canonical", href: "https://zariaboostmm.pages.dev/" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Playfair+Display:wght@500;600;700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Noto+Sans+Myanmar:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="my">
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: APPEARANCE_INIT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: LANGUAGE_INIT_SCRIPT }} />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const hydrated = useHydrated();
  const routePending = useRouterState({ select: state => state.isLoading || state.status === "pending" });
  const pending = hydrated && routePending;
  const pathname = useRouterState({ select: state => state.location.pathname });
  useReveal(`${pathname}:${pending}`);
  useEffect(() => initLanguageTranslator(), [pathname]);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <MotionEffects />
      <div aria-hidden="true" className="aurora"><span /><span /><span /></div>
      <div aria-hidden="true" className="vignette" />
      <div aria-hidden="true" className="grain" />
      <div aria-hidden="true" className="snow-dots">
        {Array.from({ length: 36 }).map((_, i) => (
          <span key={i} style={{ left: `${(i * 29) % 100}%`, width: 3 + (i % 4), height: 3 + (i % 4), opacity: 0.45 + (i % 5) * 0.11, animationDuration: `${9 + (i % 7) * 2}s`, animationDelay: `${-(i % 11)}s` }} />
        ))}
      </div>
      <SiteHeader />
      <div key={pending ? "loading" : pathname} className="page-fade">
        {pending ? <PageSkeleton /> : <Suspense fallback={<PageSkeleton />}><Outlet /></Suspense>}
      </div>
      <SiteFooter />
      <AiSupportWidget />
      <PwaInstallBanner />
      <MobileBottomNav />
      <div aria-hidden="true" className="h-20 sm:hidden" />
      <Toaster position="top-center" />
    </QueryClientProvider>
  );
}
