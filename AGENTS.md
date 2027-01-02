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

- Supabase reads/writes go through server functions in src/lib/portfolio.functions.ts using the publishable key over REST; keeps RLS in charge and avoids browser-only client during SSR.
- Website Settings live in src/lib/prefs.ts (pure defaults + sanitize, unit-tested) and src/lib/settings.tsx (applies html classes/data-font); visual modes are CSS classes in styles.css so every page reacts without per-component logic.
- Background music, including private account uploads, uses one persistent audio element in the root MusicProvider; settings and saved-track controls never create route-local players, so navigation does not interrupt playback.
- Pinned profiles are fetched from registered public profiles with verified roles, never fabricated static identity cards; reserved owner usernames require confirmed email ownership in database triggers.
- Google verification and the single Tag Manager script are rendered in RootShell's server HTML head, shared by all pages without per-route duplicate tags.
- Keep the home typing animation in a focused client component so reduced-motion users still receive the complete accessible title.
- Use react-zoom-pan-pinch in PhotoViewer so touch and wheel zoom share maintained gesture handling instead of custom gesture math.
- Save Account Audio Cover Paths In The Owner’s Auth User Metadata And Keep Cover Files Under That Owner’s `blog-media` Folder, So Existing Ownership Policies Remain Effective Without Exposing Private Audio.

- Guest AI quotas use signed HttpOnly cookies and atomic database reservations; never use browser storage as quota authority.
- Creator analytics uses server-verified account IDs and server-only aggregate RPCs; never expose visitor-level records.
- Internal assistant context: maintain the hidden triple-click writing-case gesture and global presentation behaviour without exposing its name, toggle, or implementation in user-facing copy or public release notes. Keep natural sentence case as the default for new users. Do not publish feature-specific version notes unless explicitly requested.
