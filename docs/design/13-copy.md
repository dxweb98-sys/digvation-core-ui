# 13 · Status history and audit labels (core-v2 unit C) — copy

Approved 2026-12-03. The authority for every new or changed text of design 13, ID and EN; `{a}` marks a runtime value. Keys are the prototype keys: map them to the catalog and keep the text exactly. Texts not listed here stay as in `07-08-copy.md` and `10-copy.md`.

## 07 · Client detail — Riwayat status (D42)

| Key | ID | EN |
|---|---|---|
| `cl.histT` (section title) | Riwayat status | Status history |
| `cl.hType` (filter label) | Jenis | Type |
| `cl.hAll` (filter option) | Semua jenis | All types |
| `cl.hTypes.client` | Klien | Client |
| `cl.hTypes.brand` | Brand | Brand |
| `cl.hTypes.legal_entity` | Badan hukum | Legal entity |
| `cl.hWhen` (column) | Waktu | Time |
| `cl.hItem` (column) | Data | Record |
| `cl.hChange` (column) | Perubahan | Change |
| `cl.hReason` (column) | Alasan | Reason |
| `cl.hBy` (column) | Oleh | By |
| `cl.hCreated` (no `previous_status`) | Dibuat | Created |
| `cl.hSys` (`changed_by` null) | Sistem · {a} | System · {a} |
| `cl.hCount` (toolbar meta) | {a} perubahan | {a} change / changes |
| `cl.hEmptyT` | Belum ada perubahan status | No status changes yet |
| `cl.hEmptyB` | Perubahan status klien, brand, dan badan hukum akan tercatat di sini. | Status changes of the client, its brands, and its legal entities are recorded here. |
| `cl.hNoneT` (filtered, no rows) | Tidak ada perubahan untuk jenis ini | No changes of this type |
| `cl.hNoneB` | Pilih jenis lain, atau tampilkan semua jenis. | Choose another type, or show all types. |
| `cl.hClear` | Hapus filter | Clear filters |
| `cl.hErrT` (load error) | Riwayat belum bisa dimuat | The history can’t be loaded |
| `cl.hErrB` | Muat ulang halaman. Data klien lainnya tetap bisa dipakai. | Reload the page. The rest of the client data still works. |

Status badges reuse `cl.st` (Draf, Aktif, Ditangguhkan, Diarsipkan) with the 07 badge colours. `{a}` in `cl.hSys` is `source` as stored (for example `cli:client-import`, `dev-seed`). The toolbar meta adds ` · Jenis: {type}` when the filter is set. Pagination text comes from DDataTable.

## 10 · Access audit (D49)

| Key | ID | EN |
|---|---|---|
| `au.noNames` (changed) | Catatan lama menampilkan ID pengguna, bukan nama, karena Anda tidak punya izin melihat pengguna. | Older entries show user IDs instead of names, because you can’t view users. |

Actor and target show `actor_label` / `target_label` when present, without any lookup; older rows (labels null) keep the 10 behaviour.
