import { Link } from "@tanstack/react-router";
import icon from "@/assets/zaria-icon.png";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-5 py-8 text-center text-sm text-muted-foreground">
        <Link to="/" className="inline-flex items-center gap-2" aria-label="Zaria home">
          <img src={icon} alt="" className="size-8 object-contain" />
          <span className="font-serif text-base font-bold tracking-[0.18em] text-foreground">ZARIA</span>
        </Link>
        <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 leading-[1.8]">
          <a href="/#catalogue" className="hover:text-foreground">Services &amp; rates</a>
          <Link to="/auth" className="hover:text-foreground">Sign in</Link>
          <a href="https://t.me/zariadp" target="_blank" rel="noreferrer" className="hover:text-foreground">Free lessons</a>
          <Link to="/support" className="hover:text-foreground">Support</Link>
          <Link to="/api-info" className="hover:text-foreground">API / Reseller</Link>
          <Link to="/terms" className="hover:text-foreground">Terms</Link>
          <Link to="/privacy" className="hover:text-foreground">Privacy</Link>
          <Link to="/refund" className="hover:text-foreground">Refund</Link>
        </nav>
        <p className="text-xs">© 2026 Zaria · Myanmar · Premium growth, local price.</p>
      </div>
    </footer>
  );
}
