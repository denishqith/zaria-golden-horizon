import { Link } from "@tanstack/react-router";
import icon from "@/assets/zaria-icon.png";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:grid-cols-2 md:gap-6 text-sm text-muted-foreground md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <Link to="/" className="inline-flex items-center gap-2.5" aria-label="Zaria home">
            <img src={icon} alt="" className="size-9 object-contain" />
            <span className="font-serif text-base font-bold tracking-[0.18em] text-foreground">ZARIA</span>
          </Link>
          <p className="mt-3 max-w-xs leading-[1.8]">Premium growth, local price — social media services for Myanmar.</p>
          <Link to="/auth" className="mt-3 inline-block font-medium leading-[1.8] text-primary underline-offset-4 hover:underline">Sign in</Link>
        </div>
        <nav aria-label="Explore" className="grid content-start gap-2.5 leading-[1.8]">
          <span className="eyebrow">Explore</span>
          <a href="/#catalogue" className="hover:text-foreground">Services & rates</a>
          <a href="https://t.me/zariadp" target="_blank" rel="noreferrer" className="hover:text-foreground">Free lessons · @zariadp</a>
          <a href="https://t.me/zariasocialboost" target="_blank" rel="noreferrer" className="hover:text-foreground">Support · @zariasocialboost</a>
        </nav>
        <nav aria-label="Legal" className="grid content-start gap-2.5 leading-[1.8]">
          <span className="eyebrow">Legal</span>
          <Link to="/terms" className="hover:text-foreground">Terms</Link>
          <Link to="/privacy" className="hover:text-foreground">Privacy</Link>
          <Link to="/refund" className="hover:text-foreground">Refund</Link>
        </nav>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-5 py-4 text-xs text-muted-foreground">© 2026 Zaria · Myanmar</p>
      </div>
    </footer>
  );
}
