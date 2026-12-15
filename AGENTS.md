<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture rules
- Gate the root route-loading replacement on hydration; why: SSR content must match the first client render before navigation skeletons replace it.
- Glass surfaces share global surface, border, shadow, and backdrop tokens through glass/hairline-card utilities; why: visual refinements cover every existing card without altering page behavior or layout.
- Decorative motion is isolated in MotionEffects/useReveal and CountUp preserves the final text footprint and accessible value; why: animation must not alter navigation, data, or page layout.
- Wallet payment destinations live in a shared payment-methods configuration; why: the displayed accounts can be verified without loading an authenticated page.
- All upstream SMM provider calls and wallet balance changes go through server functions in src/lib/smm.functions.ts; why: keep the API key server-side and balances tamper-proof.
- Provider catalog normalization is client-safe, while public-page detail retrieval is isolated in a server-only helper called by catalog sync; why: match descriptions and completion estimates by provider ID without shipping parsing or credentials to the browser.
- Balances change only via the service-role `adjust_balance` SQL function, with orders reserved atomically by `reserve_order`; why: atomic, never negative, users cannot edit their own balance.
- Roles live in `user_roles` (checked with `has_role`); the first registered user becomes admin; why: avoid privilege escalation via profile edits.
- Advisor order links carry validated service IDs and quantities in new-order search parameters; resolve them against the active catalog before initializing the form so recommendations survive navigation and reload without bypassing order validation.
- Social platform controls and catalog headers share PlatformLogo using Simple Icons paths and semantic platform color tokens; why: keep recognizable marks and selection styling consistent across pages without external image requests.
- Shared pricing and `reserve_order` round the selling rate before quantity calculation and round the final charge; why: legacy decimal rates must debit the exact amount shown to customers without rewriting balances.
- Category selection uses a controlled glass popover with a bounded card grid; why: keep the order form reachable on phones even with a large catalogue.
- Payment marks use shared CDN-backed PaymentLogo at fixed dimensions; why: both payment areas show matching genuine artwork without duplicating assets.
