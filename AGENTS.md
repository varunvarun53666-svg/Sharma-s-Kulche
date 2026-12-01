<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Sharma's Kulche site
- Branch, menu and gallery content lives in src/data/*.ts; pages read only from there so the owner edits one file.
- Reviews: public.reviews with approved=false on insert (RLS); only approved rows are readable. Moderation is done by flipping approved in the database.
- Open/Closed badges compute in IST via src/lib/hours.ts on the client only (avoids hydration mismatch).
- Contact form sends via a pre-filled WhatsApp message (no table) — keep it that way unless asked to store enquiries.
- Catering and franchise leads use server-validated server functions and privileged inserts; only admin-role accounts may read leads or mark them contacted, and Resend notification sending stays optional so mail failures never block saving.
- Online ordering uses the owner's external Supabase project: SQL lives in database/external/ (owner runs it manually) and server code reads ORDERS_DB_* first, then SUPABASE_*, via src/lib/orders-db.server.ts — Lovable reserves SUPABASE_*/VITE_* and the generated client still points at Lovable Cloud.
- Ordering money is integer paise calculated server-side from database prices; the browser never supplies prices, fees or distance.
