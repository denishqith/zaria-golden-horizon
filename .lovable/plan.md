# ZARIA Admin Control Center

## Preserve and reuse
Keep the customer website, existing accounts, services, orders, deposits, balances, logo, and AI advisor. Extend the existing authentication, admin service/user editors, private receipt storage, provider integration, and atomic wallet approval functions rather than replacing them.

The current admin already supports basic service editing, wallet adjustments, deposit decisions, and order status changes. It does not yet provide the full ledger, audit trail, refunds, settings, or dedicated navigation described in your document.

## 1. Secure admin foundation
- Add `/admin/login` using the existing sign-in provider, and protect all control-center pages and privileged operations.
- Preserve existing authorized administrators. Stop automatically granting administrator access to future first signups; never create default credentials.
- Add “ZARIA ADMIN PANEL”, administrator name/role, collapsible desktop sidebar, mobile drawer, search, notification badges, and safe logout.
- Apply the requested black/purple/violet/white admin theme only to the control center; keep customer styling unchanged.

## 2. Deposits, customers, and financial safeguards
- Deposit pages with Pending/Approved/Rejected tabs, search, filters, dates, pagination, private receipt previews, manual-verification confirmation, and rejection reasons.
- Record reviewer and decision time. Credit exactly once through a locked database transaction; reject repeated decisions without changing balances.
- Validate positive deposit amounts, receipt types/sizes, ownership, and duplicate references. Support full references while preserving legacy last-six-digit requests; last six digits alone cannot prove two payments are identical.
- Customer detail pages with balances, orders, deposit/activity history, suspension/reactivation, and audited wallet adjustments requiring reasons.
- Add an immutable ledger for deposits, purchases, refunds, and adjustments, with safe exports and reconciliation. Preserve existing balances as explicit opening balances; do not invent unavailable historical transactions.
- Make order creation/debit atomic, handle provider failures safely, and prevent duplicate purchases/refunds. A provider-accepted cancellation must precede a provider-order refund; manual-order refunds follow validated admin rules.

## 3. Catalog, prices, and orders
- Services: create/edit/archive/duplicate, activation, provider/manual mode, delivery estimates, instructions, warnings, and customer visibility.
- Categories: create/edit/reorder; service ordering and bulk actions.
- Pricing manager: fixed/percentage changes by selection/category, old/new preview, validation, confirmation, and immutable before/after audit records. Preserve historical order charges and customized prices during provider sync.
- Orders: searchable/filterable pages, details, internal notes, validated statuses including Failed, immutable history, manual fulfillment, provider status refresh, and safe cancellation/refund actions.

## 4. Settings and website customization
- Persist enabled payment methods, real account numbers, and instructions. Retain KBZPay `09402728621`; do not invent other destinations.
- Customer-site settings for logo/assets, colors, theme, approved fonts/button styles, homepage content/ordering, footer/contact/social links, support, announcements, visibility, and maintenance mode.
- Separate admin appearance settings. Save Draft, Preview, Publish, and Reset to saved settings; no code deployment needed for routine changes.
- Sanitize text/links, validate uploads and settings, and keep sensitive configuration out of public settings.

## 5. Overview, reports, notifications, and audit
- Real database totals, recent customers/orders/transactions, status breakdowns, date-range revenue charts, quick actions, popular services, and daily/weekly/monthly CSV reports.
- Distinguish deposits from sales/profit. Label missing historical provider costs as unavailable rather than guessing.
- Notification center for pending deposits/new orders; prevent duplicate events.
- Optional Telegram bot configuration through a secure secret prompt, destination settings, and test notification. Telegram remains disabled until credentials are provided.
- Read-only audit pages covering financial actions, service/price changes, order decisions, settings publication, and administrator permission changes.

## Technical approach
- Extend the current Lovable Cloud schema with additive migrations, grants, indexes, owner/admin read policies, and transaction functions. No production resets or destructive column/table changes.
- Keep privileged business operations in authenticated server functions with server-side role checks. Protect account suspension across both customer actions and reads.
- Use database triggers/transactions for ledger and audit consistency, record locking for decisions/refunds, and unique idempotency references for repeated submissions.
- Build separate working admin pages under an admin-only layout; hide the customer header only on admin pages. Reuse the existing design controls and keep theme tokens scoped independently.
- Connect settings publication to existing customer views without changing their default appearance.

## Verification and completion criteria
- Test unauthorized requests and cross-customer data access, including direct operation calls rather than only navigation.
- Test approval, rejection, repeated/concurrent approval, negative-balance prevention, purchase failure recovery, refunds, and reconciliation.
- Test service CRUD, activation, categories, price changes, preserved historical charges, and provider sync protection.
- Test draft/preview/publish/reset, exports, notifications, and configured Telegram delivery.
- Verify administrator workflows in the signed-in browser, plus iPhone-size and desktop layouts. Do not send a paid provider order without explicit consent; use a clearly identified disposable manual order for financial tests.
- Report each tested outcome and any configuration or authorization blocker. Do not present unimplemented menu items or placeholder actions as finished.