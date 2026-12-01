# Sharma’s Kulche

A premium, mobile-first restaurant and online-ordering site for Sharma’s Kulche in Bengaluru. The visual system uses saffron, cream and charcoal, Abril Fatface headings, Poppins body text, warm food photography and Framer Motion interactions.

## Pages

- Home — signature dishes, branches, reviews and direct-order actions.
- Menu / Order Online — food menu and ordering entry point.
- Locations — Kammanahalli, VV Puram and Bharathiya City, with hours, phone and maps.
- Reviews — approved reviews, customer submissions and Google review links.
- Franchise — franchise information and enquiries.
- Contact — branch contact details, social links and the WhatsApp enquiry form.
- Cart — the visitor’s persistent order cart.

## Stack

TanStack Start, React, TypeScript, Tailwind CSS, shadcn/ui and Framer Motion. Server functions and API handlers use Web-standard APIs so they can run on Cloudflare Workers.

## Existing enquiry and review flow

Catering and franchise leads, contact enquiries and reviews retain their existing behaviour. Catering/franchise submissions and review submissions use the server-side Google Sheets integration in `src/lib/leads.functions.ts`, `src/lib/reviews-api.ts` and `src/lib/sheets.server.ts`. Do not route these submissions through the ordering database.

## Content

- Branch addresses, hours, phone and map details: `src/data/branches.ts`.
- Current display menu: `src/data/menu.ts`.
- Brand palette and typography: `src/styles.css` and the root route head.

## Development

```sh
bun install
bun run dev
bun run test
```

## Ordering database setup (external Supabase)

1. Supabase → SQL Editor: paste and run `database/external/001_online_ordering.sql` (safe to re-run).
2. Supabase → Authentication → Users: create your owner account (email + password).
3. SQL Editor: run `database/external/002_make_owner.sql` to make that account the owner.
4. Add the service role key as a server secret (`ORDERS_DB_SERVICE_ROLE_KEY` in Lovable, `SUPABASE_SERVICE_ROLE_KEY` on Cloudflare). See `.env.example` for every variable.

These files are kept outside `drizzle/` and `supabase/migrations/` because those folders are applied to this project's built-in Lovable Cloud database, not your external project.
