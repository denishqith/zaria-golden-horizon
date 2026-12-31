import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { PROMO_BANNER } from "@/lib/site-config";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { LogOut, Menu, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useProfile, useSession } from "@/hooks/use-auth";
import { formatKs } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { AppearanceMenu } from "@/components/AppearanceMenu";
import icon from "@/assets/zaria-icon.png";

const appLinks = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/new-order", label: "New order" },
  { to: "/advisor", label: "AI advisor" },
  { to: "/orders", label: "Orders" },
  { to: "/add-funds", label: "Add funds" },
] as const;

export function SiteHeader() {
  const { user, ready } = useSession();
  const { data } = useProfile(user?.id);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  const name = data?.profile?.full_name || user?.email?.split("@")[0] || "";

  return (
    <>
    <div className="sticky top-2 z-[70] mx-auto w-[calc(100%-1rem)] max-w-6xl">
    <header className={`relative z-10 overflow-visible glass ${open ? "rounded-3xl" : "rounded-full"}`}>
      <div className="mx-auto flex h-14 items-center justify-between px-4 sm:px-5">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <img src={icon} alt="Zaria logo" className="size-9 shrink-0 object-contain" />
          <span className="leading-tight">
            <span className="flex items-center gap-1 text-base font-extrabold tracking-tight">ZARIA <span aria-hidden="true" className="text-xs text-blue-600">✦</span></span>
            <span className="block whitespace-nowrap text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">SMM Panel · Myanmar</span>
          </span>
        </Link>
        {user ? (
          <>
            <nav className="hidden items-center gap-6 text-sm md:flex">
              {appLinks.map((l) => (
                <Link key={l.to} to={l.to} className="text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>
                  {l.label}
                </Link>
              ))}
              {data?.isAdmin && (
                <Link to="/admin" className="text-muted-foreground hover:text-foreground" activeProps={{ className: "text-foreground" }}>
                  Admin
                </Link>
              )}
            </nav>
            <div className="hidden items-center gap-3 md:flex">
              <Link to="/add-funds" className="num rounded-full border border-border px-3 py-1 text-xs">
                {data?.profile ? formatKs(data.profile.balance) : "Loading…"}
              </Link>
              <Avatar url={data?.profile?.avatar_url} name={name} />
              <AppearanceMenu />
              <Button variant="ghost" size="icon" onClick={signOut} aria-label="Log out">
                <LogOut />
              </Button>
            </div>
            <div className="flex items-center gap-2 md:hidden">
              <AppearanceMenu />
              <button onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} className="flex size-10 items-center justify-center rounded-xl border border-border bg-card/60 text-foreground">
                {open ? <X className="size-5" /> : <Menu className="size-5" />}
              </button>
            </div>
          </>
        ) : (
          <>
            <nav aria-label="Sections" className="hidden items-center gap-6 text-sm font-semibold lg:flex">
              {[["/#services","ဝန်ဆောင်မှုများ"],["/#payments","ငွေဖြည့်ရန်"],["/#how","အသုံးပြုပုံ"],["/#catalogue","ဈေးနှုန်းများ"],["/#faq","FAQ"]].map(([href,label])=>(
                <a key={href} href={href} className="leading-[1.7] text-muted-foreground transition-colors hover:text-blue-600">{label}</a>
              ))}
            </nav>
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <AppearanceMenu />
              {ready && (
                <>
                  <Button asChild variant="outline" size="sm" className="hidden h-9 shrink-0 rounded-full px-3 text-sm font-semibold min-[480px]:inline-flex sm:px-4"><Link to="/auth">Sign in</Link></Button>
                  <Button asChild size="sm" className="h-9 shrink-0 rounded-full bg-blue-600 px-3 text-sm font-bold text-white hover:bg-blue-700 sm:px-4"><Link to="/auth" search={{ mode: "signup" }}>Get started</Link></Button>
                </>
              )}
              <button onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card/60 text-foreground lg:hidden">
                {open ? <X className="size-5" /> : <Menu className="size-5" />}
              </button>
            </div>
          </>
        )}
      </div>
      {!user && open && (
        <div className="border-t border-border px-4 pb-4 lg:hidden">
          <nav className="flex flex-col gap-1 pt-3" aria-label="Mobile">
            {[["/#services","ဝန်ဆောင်မှုများ"],["/#payments","ငွေဖြည့်ရန်"],["/#how","အသုံးပြုပုံ"],["/#catalogue","ဈေးနှုန်းများ"],["/#faq","FAQ"]].map(([href,label])=>(
              <a key={href} href={href} onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-sm font-medium leading-[1.7] hover:bg-muted">{label}</a>
            ))}
            <a href="https://t.me/zariadp" target="_blank" rel="noreferrer" className="rounded-xl px-3 py-3 text-sm font-medium hover:bg-muted">Free lessons · @zariadp</a>
            <a href="https://t.me/zariasocialboost" target="_blank" rel="noreferrer" className="rounded-xl px-3 py-3 text-sm font-medium hover:bg-muted">Support · @zariasocialboost</a>
            <Link to="/auth" onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-sm font-semibold text-primary hover:bg-muted">Sign in</Link>
            <Link to="/auth" search={{ mode: "signup" }} onClick={() => setOpen(false)} className="mt-2 rounded-full bg-brand-gradient px-4 py-3 text-center text-sm font-semibold text-primary-foreground">Get started</Link>
          </nav>
        </div>
      )}
      {user && open && (
        <div className="border-t border-border px-4 pb-4 md:hidden">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <Avatar url={data?.profile?.avatar_url} name={name} />
              <span className="text-sm">{name}</span>
            </div>
            <span className="num text-sm">{data?.profile ? formatKs(data.profile.balance) : "Loading…"}</span>
          </div>
          <nav className="flex flex-col gap-1">
            {[...appLinks, ...(data?.isAdmin ? [{ to: "/admin", label: "Admin" } as const] : [])].map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-sm hover:bg-muted">
                {l.label}
              </Link>
            ))}
            <Link to="/support" onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-sm hover:bg-muted">
              Support ticket
            </Link>
            <button onClick={signOut} className="rounded-xl px-3 py-3 text-left text-sm text-destructive hover:bg-muted">Log out</button>
          </nav>
        </div>
      )}
    </header>
    </div>
    {pathname !== "/ai-support" && PROMO_BANNER.enabled && new Date() < new Date(PROMO_BANNER.expiresAt) && (
      <div className="mx-auto w-[calc(100%-1rem)] max-w-6xl">
        <div className="newyear-banner" aria-label={PROMO_BANNER.text}><span>✦</span><span>{PROMO_BANNER.text}</span><span>✦</span></div>
      </div>
    )}
    </>
  );
}

function Avatar({ url, name }: { url?: string | null | undefined; name: string }) {
  if (url) return <img src={url} alt={name} className="size-8 rounded-full border border-border object-cover" />;
  return (
    <span className="flex size-8 items-center justify-center rounded-full bg-brand-gradient font-serif text-primary-foreground">
      {(name[0] || "Z").toUpperCase()}
    </span>
  );
}
