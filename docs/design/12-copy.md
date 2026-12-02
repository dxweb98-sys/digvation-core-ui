# 12 · Clients and master data follow-ups (core-v2 unit B) — copy

Approved 2026-12-03. The authority for every new or changed text of design 12, ID and EN; `{a}`, `{b}` mark runtime values. Keys are the prototype keys: map them to the catalog and keep the text exactly. Texts not listed here stay as in `07-08-copy.md` and `09-copy.md`.

## 07 · Clients list (D43)

| Key | ID | EN |
|---|---|---|
| `cl.search` (changed) | Cari klien, bisnis, atau brand | Search clients, businesses, or brands |
| `cl.businesses` (reused as column) | Bisnis | Businesses |
| `cl.cBrandsAct` (new column) | Brand aktif | Active brands |

The mobile card shows `Bisnis: {a}` and `Brand aktif: {b}` on one line under the email and phone.

## 08 · Managing client data (D44, D45, D46, drift D3)

| Key | ID | EN |
|---|---|---|
| `mg.moveB` (changed) | Tagihan berikutnya untuk brand ini ikut bisnis yang dipilih. | The next invoices for this brand follow the chosen business. |
| `mg.narrowT` (new) | Brand ini masih punya kontak khusus | This brand still has its own contacts |
| `mg.narrowB` (new) | Kontak di bawah hanya mengurus brand ini di bisnis {a}. Sebelum pindah, buka bisnis {a}, lalu ubah Brand yang diurus menjadi Semua brand di bisnis ini, atau hapus kontaknya. | The contacts below handle only this brand in business {a}. Before moving, open business {a} and set Brand handled to Every brand of this business, or delete the contact. |
| `mg.leArchivedNote` (changed) | Tagihan berikutnya atas nama alias bisnis. Selama diarsipkan, data badan hukum ini tidak bisa diubah. | The next invoices are issued under the business alias. While archived, this legal entity can’t be changed. |
| `mg.srv.lastBiz` (new, `CLIENT_LAST_BUSINESS`) | Bisnis tidak bisa dihapus / Ini satu-satunya bisnis klien ini. Setiap klien perlu minimal satu bisnis. | The business can’t be deleted / This is the client’s only business. Every client needs at least one business. |
| `mg.srv.leArchived` (new, `LEGAL_ENTITY_ARCHIVED`) | Badan hukum sudah diarsipkan / Muat ulang halaman. Untuk mengubah datanya, aktifkan lagi badan hukum ini dulu. | The legal entity is archived / Reload the page. To change its data, reactivate the legal entity first. |
| `mg.srv.brandMoved` (new, `CLIENT_CONTACT_BRAND_MISMATCH`) | Brand sudah pindah bisnis / Brand yang dipilih sekarang ada di bisnis lain. Muat ulang halaman, lalu pilih lagi Brand yang diurus. | The brand moved to another business / The chosen brand is now in another business. Reload the page, then choose Brand handled again. |

`BRAND_CONTACTS_NARROWED` uses `mg.narrowT` and `mg.narrowB` with the names from `error.details[].name` as a list, in a danger alert at the top of the dialog. Before saving, the same texts show as a warning alert in place of the `mg.afterT`/`mg.moveB` note whenever the chosen business differs from the current one and the brand has contacts narrowed to it; Simpan is disabled then. A business-type-only change keeps the normal note and stays enabled.

## 09 · Business types (D47, D48)

| Key | ID | EN |
|---|---|---|
| `bt.search` (new) | Cari kode atau nama | Search code or name |
| `bt.all` (new, status filter) | Semua | All |
| `bt.cBrands` (new column) | Brand | Brands |
| `bt.usedBy` (new, mobile card) | Dipakai {a} brand · for 0: Belum dipakai brand | Used by {a} brand / brands · for 0: Not used by any brand |
| `bt.count` (changed) | {a} jenis usaha | {a} business type / business types |
| `bt.showing` (new, pagination) | Menampilkan {a} dari {b} jenis usaha | Showing {a} of {b} business types |
| `bt.noneT` (new) | Tidak ada jenis usaha yang cocok | No matching business types |
| `bt.noneB` (new) | Coba kata kunci atau status lain. | Try another keyword or status. |
| `bt.clear` (new) | Hapus filter | Clear filters |
| `bt.inUseT` (new) | Masih dipakai {a} brand | Still used by {a} brand / brands |
| `bt.srv.inUse` body (changed) | Ganti dulu jenis usaha setiap brand yang memakainya, termasuk brand yang sudah diarsipkan: buka halaman brand, lalu menu ⋯ › Ganti bisnis atau jenis usaha. Brand milik klien yang diarsipkan baru bisa diubah setelah kliennya diaktifkan lagi. | First change the business type of every brand that uses it, archived brands included: open the brand page, then the ⋯ menu › Change business or business type. A brand of an archived client can be changed only after the client is reactivated. |

The toolbar meta adds ` · Status: {status}` when the status filter is set, like the other lists. The archive dialog of a type with `brand_count > 0` shows a warning alert `bt.inUseT` + the `bt.srv.inUse` body instead of the text and the reason field, with one button "Tutup" / "Close". The server refusal (`BUSINESS_TYPE_IN_USE` after the dialog opened) keeps the danger alert `bt.srv.inUse`.
