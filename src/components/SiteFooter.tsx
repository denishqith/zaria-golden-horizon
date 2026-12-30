import { Link } from "@tanstack/react-router";
import icon from "@/assets/zaria-icon.png";
import { useSession } from "@/hooks/use-auth";

export function SiteFooter() {
  const { user, ready } = useSession();
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:px-6 md:flex-row md:items-center lg:px-8">
        <Link to="/" className="inline-flex items-center gap-2" aria-label="Zaria home">
          <img src={icon} alt="" className="size-8 object-contain" />
          <span><span className="block text-sm font-extrabold text-foreground">ZARIA</span>
          <span className="block text-xs">© {new Date().getFullYear()} Zaria · Myanmar · Premium growth, local price.</span></span>
        </Link>
        <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 leading-[1.8]">
          <a href="/#catalogue" className="hover:text-foreground">ဈေးနှုန်းများ</a>
          <a href="/#how" className="hover:text-foreground">Order တင်နည်း</a>
          <a href="/#faq" className="hover:text-foreground">FAQ</a>
          {!ready ? null : user ? (
            <Link to="/dashboard" className="hover:text-foreground">Dashboard</Link>
          ) : (
            <Link to="/auth" className="hover:text-foreground">Sign in</Link>
          )}
          <a href="https://t.me/zariadp" target="_blank" rel="noreferrer" className="hover:text-foreground">Free lessons</a>
          <Link to="/support" className="hover:text-foreground">အကူအညီ (@zariasocialboost)</Link>
          <Link to="/terms" className="hover:text-foreground">Terms</Link>
          <Link to="/privacy" className="hover:text-foreground">Privacy</Link>
          <Link to="/refund" className="hover:text-foreground">Refund</Link>
        </nav>
      </div>
    </footer>
  );
}
