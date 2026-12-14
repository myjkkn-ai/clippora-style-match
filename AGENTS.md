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

## Clippora architecture

- Keep private profile, order, wishlist, review, feedback and admin mutations in authenticated TanStack server functions; browser storage is only a guest convenience, never a security boundary.
- Gate customer pages through the `_authenticated` pathless layout and owner access through `public.user_roles` plus `has_role`; never derive admin privileges from editable profile fields or local storage.
- Recompute checkout prices on the server from the fixed catalog rules so browser-submitted totals cannot change what a customer is charged.
- Keep owner catalogue and combo-offer changes in server-checked admin functions and use owner-only storage rules for uploaded offer images, so customer browsers cannot alter shared shop content.
- Create a `public.profiles` row from the `auth.users` signup trigger so every registered customer has a secure profile before using account features.
- Keep AI inference in authenticated TanStack server functions backed by the Lovable AI Gateway, so customer images, chat history and shop data remain private while responses can use the live catalogue.
