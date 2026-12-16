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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## WiriSpeak architecture
- Keep the imported WiriSpeak identity and RIWI coach assistance; preserve its learning context during future changes.
- Keep model calls in `src/lib/ai.server.ts`, reached by the app's NDJSON route; credentials never enter client code.
- Use shared client-safe privacy and evaluation rules in `src/lib/responsible-ai.ts`, with rule tests in `src/test` to prevent unsupported compliance claims.
- Keep chat and evaluation state in React memory only; this app requires session-only history, not persistent conversation storage.
- Ground source links only in actual web-search citation events, not model-written URLs, to prevent fabricated references.
- Compose chat with installed AI Elements and add only compatible button sizes when their primitives need them.
- Drain chat text before displaying it so the shared privacy filter covers details split across stream chunks; retain visible progress throughout generation.
- Keep original HTML addresses as redirects to the functioning chat, so imported links remain usable.
- Exclude generated Gateway declarations from lint formatting; regenerate them only with the Gateway CLI.
- Keep evaluation activity selection in URL search state and plain-language guide copy separate from evaluation execution logic, so presentation changes never alter verdicts.
