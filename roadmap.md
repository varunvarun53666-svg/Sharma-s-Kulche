# Sharma's Kulche online ordering

- [x] Stage 0 — Remove Gallery and Our Story, move Contact to `/contact`, update navigation/footer, hero ordering actions, and cart entry point. Verified: build OK, 17 tests passing, desktop/mobile browser checks clean.
- [x] Stage 1 — External-database SQL setup, RLS, staff roles, settings, branches and 57-item draft menu (`database/external/`). Verified on a temporary Postgres: runs twice cleanly, public blocked from orders. Waiting on owner to run SQL + add service key.
- [ ] Stage 2 — Build the database-backed ordering menu, branch availability, persistent cart drawer, and `/cart`.
- [ ] Stage 3 — Build guest checkout, server-side branch/distance selection, delivery fees, and boundary tests.
- [ ] Stage 4 — Add Razorpay order creation, Web Crypto signature verification, webhooks, expiry, retries, and refunds.
- [ ] Stage 5 — Add public order confirmation/tracking, order lookup, and optional customer order history.
- [ ] Stage 6 — Build staff admin orders, menu, settings, payments, reports, staff, printing, and branch controls.
- [ ] Stage 7 — Add non-blocking Telegram and email order alerts behind `notifyNewOrder`.
- [ ] Stage 8 — Add quoted Borzo rider booking, callback handling, and manual fallback.
- [ ] Stage 9 — Add legal/policy pages and footer legal/business details.
- [ ] Stage 10 — Finish structured data, access/business-rule tests, documentation, and go-live checklist.
- [ ] External setup — Owner supplies the external project URL and credentials, runs the supplied SQL, and creates the owner staff account.

## Existing behaviour to preserve

- Catering/franchise leads and reviews continue through the existing Google Sheets server flow.
- Keep the saffron/cream/charcoal design, existing contact links, social icons, and branch content.
- Only Kammanahalli and Bharathiya City offer online ordering; VV Puram remains dine-in/takeaway.
