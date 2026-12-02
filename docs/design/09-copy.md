# Copy for design 09 (business types master)

Approved 2026-12-02. The authority for every text of this screen, ID and EN; `{a}`, `{b}` mark runtime values. Keys are the prototype keys: map them to the catalog and keep the text exactly. Shared texts ("Batal", "Menyimpan…", "Simpan", "Coba lagi", load-failed) come from the shared catalog; the count line `bt.count` drops its second part when nothing is archived.

## Sidebar

| Key | ID | EN |
|---|---|---|
| `nav.group.master` | Data master | Master data |
| `nav.btypes` | Jenis usaha | Business types |
| `nav.crumb` | Data master / Jenis usaha | Master data / Business types |

## Business types page and dialogs

| Key | ID | EN |
|---|---|---|
| `bt.title` | Jenis usaha | Business types |
| `bt.lead` | Pilihan jenis usaha untuk brand. Hanya label: tidak mengatur izin, harga, atau layanan. | The business types a brand can choose. A label only: it never sets permissions, prices, or services. |
| `bt.add` | Tambah jenis usaha | Add business type |
| `bt.cName` | Jenis usaha | Business type |
| `bt.cStatus` | Status | Status |
| `bt.cUpd` | Diubah | Updated |
| `bt.cAct` | Aksi | Actions |
| `bt.count` | {a} jenis usaha · {b} diarsipkan | {a} business types · {b} archived |
| `bt.st.ACTIVE` | Aktif | Active |
| `bt.st.ARCHIVED` | Diarsipkan | Archived |
| `bt.actFor` | Aksi untuk {a} | Actions for {a} |
| `bt.mEdit` | Ubah nama | Rename |
| `bt.mArch` | Arsipkan | Archive |
| `bt.mReact` | Aktifkan lagi | Reactivate |
| `bt.emptyT` | Belum ada jenis usaha | No business types yet |
| `bt.emptyB` | Tambahkan jenis usaha supaya bisa dipilih saat menambah brand. Sampai ada, brand memakai Lainnya… dengan label sendiri. | Add business types so they can be chosen when adding a brand. Until then, brands use Other… with their own label. |
| `bt.emptyRO` | Jenis usaha yang ditambahkan admin akan tampil di sini. | Business types added by an admin appear here. |
| `bt.addT` | Tambah jenis usaha | Add business type |
| `bt.addD` | Jenis usaha baru langsung bisa dipilih untuk brand. | A new business type can be chosen for brands right away. |
| `bt.code` | Kode | Code |
| `bt.codePh` | BENGKEL | WORKSHOP |
| `bt.codeHint` | Huruf, angka, _ atau -, minimal 2 karakter. Disimpan dalam huruf besar dan tidak bisa diubah. | Letters, digits, _ or -, at least 2 characters. Stored in uppercase and can’t be changed. |
| `bt.name` | Nama | Name |
| `bt.namePh` | Contoh: Bengkel | For example: Workshop |
| `bt.nameHint` | Nama ini yang tampil di pilihan jenis usaha brand. | This name appears in the business type picker of a brand. |
| `bt.addBtn` | Tambah | Add |
| `bt.added` | Jenis usaha {a} ditambahkan. | Business type {a} added. |
| `bt.editT` | Ubah nama jenis usaha | Rename business type |
| `bt.editD` | Kode {a} tidak bisa diubah. | The code {a} can’t be changed. |
| `bt.editNote.0` | Berlaku di semua brand | Applies to every brand |
| `bt.editNote.1` | Brand yang memakai jenis usaha ini langsung menampilkan nama baru. | Brands with this business type show the new name right away. |
| `bt.saved` | Nama jenis usaha disimpan. | Business type name saved. |
| `bt.archT` | Arsipkan {a}? | Archive {a}? |
| `bt.archB` | Jenis usaha ini tidak bisa dipilih lagi untuk brand. Datanya tetap tersimpan dan bisa diaktifkan lagi. | This business type can no longer be chosen for brands. Its data is kept and it can be reactivated. |
| `bt.archBtn` | Arsipkan | Archive |
| `bt.archived` | {a} diarsipkan. | {a} archived. |
| `bt.reactT` | Aktifkan lagi {a}? | Reactivate {a}? |
| `bt.reactB` | Jenis usaha ini bisa dipilih lagi untuk brand. | This business type can be chosen for brands again. |
| `bt.reactBtn` | Aktifkan lagi | Reactivate |
| `bt.reacted` | {a} aktif lagi. | {a} is active again. |
| `bt.reason` | Alasan | Reason |
| `bt.reasonPh` | Contoh: digabung ke F&B | For example: merged into F&B |
| `bt.reasonHint` | Dicatat bersama nama Anda dan waktunya. | Recorded with your name and the time. |
| `bt.err.req` | Wajib diisi. | Required. |
| `bt.err.code` | Kode hanya boleh huruf, angka, _ atau -, minimal 2 karakter, dan diawali huruf atau angka. | Use letters, digits, _ or -, at least 2 characters, starting with a letter or digit. |
| `bt.err.taken` | Kode ini sudah dipakai jenis usaha lain. Pilih kode lain. | Another business type already uses this code. Choose another one. |
| `bt.err.r` | Isi alasannya. | Enter a reason. |
| `bt.srv.inUse.0` | Masih dipakai brand | Still used by brands |
| `bt.srv.inUse.1` | Jenis usaha ini belum bisa diarsipkan. Ganti dulu jenis usaha brand yang memakainya: buka halaman brand, lalu menu ⋯ › Ganti bisnis atau jenis usaha. | This business type can’t be archived yet. First change the business type of the brands that use it: open the brand page, then the ⋯ menu › Change business or business type. |
| `bt.srv.changed.0` | Status sudah berubah sejak halaman dibuka | The status changed after this page opened |
| `bt.srv.changed.1` | Muat ulang halaman, lalu coba lagi. | Reload the page, then try again. |
