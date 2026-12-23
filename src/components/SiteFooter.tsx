import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return <footer className="border-t border-border">
    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5 px-5 py-8 text-xs text-muted-foreground">
      <span className="font-serif text-base font-bold tracking-[0.18em] text-foreground">ZARIA</span>
      <nav aria-label="Footer" className="flex flex-wrap items-center gap-5">
        <a href="https://t.me/zariasocialboost" target="_blank" rel="noreferrer" className="hover:text-foreground">Support · @zariasocialboost</a>
        <Link to="/terms" className="hover:text-foreground">Terms</Link>
        <Link to="/privacy" className="hover:text-foreground">Privacy</Link>
        <Link to="/refund" className="hover:text-foreground">Refund</Link>
      </nav>
      <span>© {new Date().getFullYear()} Zaria · Myanmar</span>
    </div>
  </footer>;
}