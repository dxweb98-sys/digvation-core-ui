# CORE UI designs (approved)

This folder holds the product owner's approved designs. Each screen is built to match its file here.

## Rules

- A screen is built only after its design is approved. Drafts live on the Claude Design canvas "Digvation CORE — desain UI", never in this folder.
- One file per screen. An approved change replaces the file in place; there are no versioned copies.
- `00-foundation.md` applies to every screen: theme tokens (dark and warm light), font, radii, components, and the logo.
- Components come from `@digvation/ui`. CORE identity is set through `DThemeProvider` tokens. A missing component is added to the design system first, except app layout (shell, sidebar), which belongs to this app.
- If a design and the API contract disagree, stop and ask the product owner.

## Files

| File | Screen | Approved |
|---|---|---|
| `00-foundation.md` | Theme tokens, type, radii, components, logo (status contrast raised and warm light tokens strengthened 2026-11-24; date-time format and table filters 2026-11-25) | 2026-11-24 |
| `01-login.html` | Sign in, forgot password, set a new password (all states, ID/EN copy) | 2026-11-24 |
| `02-users.html` | App shell (sidebar, top bar, account menu) and the users list with deactivate/reactivate | 2026-11-24 |
| `03-change-roles.html` | Change roles dialog (multi-select, locks, server errors) and the warm light token change | 2026-11-24 |
| `04-roles.html` | Roles page, permission editor, create/edit role, deactivate/reactivate (status filter moved to the DDataTable filter section 2026-11-25) | 2026-11-25 |
| `05-invitations.html` | Invitations page, invite dialog, revoke, give roles to an accepted invitation, accept invitation (public), account without a role (status filter moved to the DDataTable filter section 2026-11-25) | 2026-11-25 |
| `06-profile.html` | My profile as a dialog from the account menu: profile tab, password tab | 2026-11-25 |
| `07-clients.html` | Clients list, client detail, business page, brand page, register client, edit client, change status (copy revised 2026-11-26) | 2026-11-25 |
| `08-manage.html` | Manage businesses, legal entities, brands and contacts (role cards, brand narrowing) | 2026-11-26 |
| `09-business-types.html` | Business types master: sidebar group Data master › Jenis usaha, list, add, rename, archive and reactivate | 2026-12-02 |
| `09-copy.md` | Every ID and EN text of design 09; the copy authority for that screen | 2026-12-02 |
| `10-access-audit.html` | Access audit: event table, filters (event, target, time, actor), detail dialog per event, names resolved when allowed | 2026-12-02 |
| `10-copy.md` | Every ID and EN text of design 10, permission labels, and shared texts added after task 09 | 2026-12-02 |
| `11-access-followups.html` | Access follow-ups for core-v2 v1.28 unit A: users filters, resend invitations, audit permission diff and resent event | 2026-12-02 |
| `11-copy.md` | New and changed texts of design 11 | 2026-12-02 |
| `12-client-followups.html` | Clients and master data follow-ups for core-v2 v1.28 unit B: clients search and counts, brand move refusal with narrowed contacts, last business, archived legal entity, business types search, filter, paging and brand count | 2026-12-03 |
| `12-copy.md` | New and changed texts of design 12 | 2026-12-03 |
| `13-history-audit-labels.html` | Status history and audit labels for core-v2 v1.28 unit C: the client page "Riwayat status" section (client, brand and legal entity events, type filter, paging) and audit actor and target names from the stored labels | 2026-12-03 |
| `13-copy.md` | New and changed texts of design 13 | 2026-12-03 |
| `14-copy.md` | Copy pass after designs 01–13: EN singular and plural counts, texts no table listed, and the generic error messages in ID and EN for the codes core-v2 throws | 2026-12-03 |
| `15-copy.md` | Small follow-ups after the copy pass: role slug format (core-v2 D50), the seeded Super Admin audit event (D51), the sign-in return path | 2026-12-03 |
| `01-06-copy.md` | Every ID and EN text of designs 01–06 (copy revision 2026-12-02); the copy authority for those screens | 2026-12-02 |
| `07-08-copy.md` | Every ID and EN text of designs 07 and 08, including toasts and dialogs no board shows; the copy authority for both | 2026-11-26 |
| `digvation-mark.svg` | Digvation logo mark (`fill="currentColor"`) | 2026-11-24 |

Open the `.html` files in a browser. Each one starts with the behaviour and copy, followed by every state as rendered.
