# 15 · Small follow-ups after the copy pass — copy

Approved 2026-12-03. Closes three findings of the copy pass task (14): role slug format, the seeded Super Admin audit event, the sign-in return path. The authority for every text below, ID and EN. Keys are the prototype keys of `01-06-copy.md` and `10-copy.md`, and the codes of `14-copy.md`; map them to the catalog and keep the text exactly.

## A. Role slug format (core-v2 D50)

A slug starts with a capital letter, then capital letters, digits or underscores, 2 to 100 characters (`^[A-Z][A-Z0-9_]{1,99}$`, after the existing upper-casing). Existing roles keep their slugs.

| Key | ID | EN |
|---|---|---|
| `rp.slugHint` (changed) | Huruf besar, angka, dan garis bawah, diawali huruf. Tidak bisa diubah setelah role dibuat. | Capital letters, digits, and underscores, starting with a letter. Can’t be changed after the role is created. |
| `rp.errSlugFormat` (new, field error) | Slug harus diawali huruf dan paling sedikit 2 karakter, misalnya FINANCE_2. | A slug starts with a letter and has at least 2 characters, for example FINANCE_2. |
| `ROLE_SLUG_CONFLICT` in the generic map (changed, 14 table C2) | Slug ini sudah dipakai role lain. Pakai slug lain, misalnya FINANCE_2. | Another role already uses this slug. Use another, for example FINANCE_2. |

The create role dialog checks the format before sending; a 400 `VALIDATION_ERROR` on `slug` from the server shows `rp.errSlugFormat` under the field. 14 used "kode role" for this code; the screens say "Slug", so the generic text follows the screens.

## B. Seeded Super Admin in the audit (core-v2 D51)

| Key | ID | EN |
|---|---|---|
| `au.ev.SUPER_ADMIN_SEEDED` (new event label) | Super Admin awal dibuat | Initial Super Admin created |

Badge variant: the same as `SUPER_ADMIN_ASSIGNED`. Actor: none (shown as the existing "Sistem" text). Target: the user, from `target_label` when present. It is listed in the event filter after `SUPER_ADMIN_ASSIGNED`.

## C. Sign-in return path

No new text. After signing in, the app returns to the page the user came from only when the account may open it; otherwise it opens the first page the account may open (the same rule as the sidebar), with no error message.
