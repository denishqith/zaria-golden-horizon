import { Link, useNavigate } from "@tanstack/react-router";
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
  const { user } = useSession();
  const { data } = useProfile(user?.id);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  const name = data?.profile?.full_name || user?.email?.split("@")[0] || "";

  return (
    <header className="sticky top-3 z-40 mx-auto w-[calc(100%-1.5rem)] max-w-6xl rounded-2xl glass">
      <div className="mx-auto flex h-16 items-center justify-between px-4 sm:px-5">
        <Link to="/" className="flex items-center gap-2">
          <img src={icon} alt="Zaria logo" className="size-9 object-contain" />
          <span className="font-serif text-xl font-bold tracking-[0.18em]">ZARIA</span>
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
              <button onClick={() => setOpen(!open)} aria-label="Menu">
                {open ? <X className="size-5" /> : <Menu className="size-5" />}
              </button>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <AppearanceMenu />
            <Button asChild variant="ghost" size="sm" className="hidden min-[420px]:inline-flex"><Link to="/auth">Sign in</Link></Button>
            <Button asChild size="sm"><Link to="/auth" search={{ mode: "signup" }}>Get started</Link></Button>
          </div>
        )}
      </div>
      {user && open && (
        <div className="border-t border-border px-5 pb-5 md:hidden">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <Avatar url={data?.profile?.avatar_url} name={name} />
              <span className="text-sm">{name}</span>
            </div>
            <span className="num text-sm">{data?.profile ? formatKs(data.profile.balance) : "Loading…"}</span>
          </div>
          <nav className="flex flex-col gap-1">
            {[...appLinks, ...(data?.isAdmin ? [{ to: "/admin", label: "Admin" } as const] : [])].map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="rounded-md px-2 py-2.5 text-sm hover:bg-muted">
                {l.label}
              </Link>
            ))}
            <button onClick={signOut} className="rounded-md px-2 py-2.5 text-left text-sm text-destructive hover:bg-muted">Log out</button>
          </nav>
        </div>
      )}
    </header>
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
