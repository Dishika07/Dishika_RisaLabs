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

## Growth Center (migrated)
- The product is the single file public/growth-center.html, shown full-screen in an iframe at /; keep edits to it minimal so it stays identical to the original.
- Its window.GC_API points at same-origin /api/store and /api/ai server routes (replacing the original Supabase edge functions).
- /api/store reads/writes public.gc_docs with the service-role client; the table has RLS on and no policies, so only server code reaches it.
- /api/ai forwards Anthropic Messages-format payloads to Claude (Opus 5.5 default, Sonnet 5.5 for "quick"; chosen for answer accuracy) via the Lovable AI Gateway (generateMessage), because the page runs its own tool loop on that format.
- Both routes enforce the shared APP_PASSWORD secret only when it is set, matching the original behaviour.
