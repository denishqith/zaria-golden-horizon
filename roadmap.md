# Current Zaria upgrade

- [ ] Fresh provider sync; reconcile API, active website, added, updated, retired and deleted-service counts, including 417/383/208 discrepancy.
- [ ] Round displayed selling rates and wallet charges consistently to whole Kyat; report three real API/markup/display/charge samples.
- [ ] Make order submission idempotent with server/database balance enforcement, insufficient-balance Top up action, and explicit failure refunds; test zero balance and duplicate submissions without spending provider funds unless approved.
- [ ] Fix catalogue/category search, Other platform, clear/reset, per-item labels, category alias grouping, grammar and internal IDs.
- [ ] Replace New order category dropdown with responsive selectable liquid-glass cards, selected check, counts and bounded Show more.
- [ ] Add official KBZPay/WavePay logos and configured WavePay destination; add support, top-up instructions, Terms, Privacy and Refund links.
- [ ] Check API secret containment, Sync API, mobile/desktop layouts, tests and build; publish only the existing domain after a clean build.
- [ ] Hide the editor badge if the current plan supports it.
