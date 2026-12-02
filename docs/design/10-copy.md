# Copy for design 10 (access audit) and shared texts

Approved 2026-12-02. The authority for every text of the access audit page, ID and EN; `{a}`, `{b}` mark runtime values. Keys are the prototype keys: map them to the catalog and keep the text exactly. Event labels `au.ev.*` replace the old audit labels in `labels.ts` ("diaktifkan kembali" becomes "diaktifkan lagi").

## Access audit page

| Key | ID | EN |
|---|---|---|
| `au.title` | Audit akses | Access audit |
| `au.lead` | Jejak perubahan akses: role, izin, pengguna, dan undangan. Terbaru di atas. Catatan tidak bisa diubah atau dihapus. | A trail of access changes: roles, permissions, users, and invitations. Newest first. Entries can’t be changed or deleted. |
| `au.cTime` | Waktu | Time |
| `au.cEv` | Kejadian | Event |
| `au.cBy` | Pelaku | Actor |
| `au.cTarget` | Target | Target |
| `au.cDetail` | Rincian | Details |
| `au.count` | {a} catatan | {a} entries |
| `au.showing` | Menampilkan {a} catatan | Showing {a} entries |
| `au.open` | Buka rincian: {a} | Open details: {a} |
| `au.fEv` | Kejadian | Event |
| `au.fTt` | Target | Target |
| `au.fTime` | Waktu | Time |
| `au.fBy` | Pelaku | Actor |
| `au.allEv` | Semua kejadian | All events |
| `au.allTt` | Semua target | All targets |
| `au.allBy` | Semua pelaku | All actors |
| `au.byMe` | Saya | Me |
| `au.time.all` | Semua waktu | Any time |
| `au.time.d1` | 24 jam terakhir | Last 24 hours |
| `au.time.d7` | 7 hari terakhir | Last 7 days |
| `au.time.d30` | 30 hari terakhir | Last 30 days |
| `au.tt.user` | Pengguna | User |
| `au.tt.role` | Role | Role |
| `au.tt.invitation` | Undangan | Invitation |
| `au.tt.authorization_catalog` | Katalog izin | Permission catalog |
| `au.ev.USER_ROLES_UPDATED` | Role pengguna diubah | User roles changed |
| `au.ev.ROLE_PERMISSIONS_UPDATED` | Izin role diubah | Role permissions changed |
| `au.ev.ROLE_CREATED` | Role dibuat | Role created |
| `au.ev.ROLE_UPDATED` | Role diubah | Role changed |
| `au.ev.ROLE_DEACTIVATED` | Role dinonaktifkan | Role deactivated |
| `au.ev.ROLE_REACTIVATED` | Role diaktifkan lagi | Role reactivated |
| `au.ev.USER_DEACTIVATED` | Pengguna dinonaktifkan | User deactivated |
| `au.ev.USER_REACTIVATED` | Pengguna diaktifkan lagi | User reactivated |
| `au.ev.INVITATION_CREATED` | Undangan dibuat | Invitation created |
| `au.ev.INVITATION_ACCEPTED` | Undangan diterima | Invitation accepted |
| `au.ev.INVITATION_REVOKED` | Undangan dicabut | Invitation revoked |
| `au.ev.INVITATION_REVOKED_DELIVERY_FAILURE` | Undangan batal: email gagal terkirim | Invitation cancelled: email not delivered |
| `au.ev.SUPER_ADMIN_ASSIGNED` | Super Admin diberikan | Super Admin granted |
| `au.ev.AUTHORIZATION_CATALOG_SYNCED` | Katalog izin disinkronkan | Permission catalog synced |
| `au.system` | Sistem | System |
| `au.systemHint` | Dicatat otomatis oleh CORE, bukan oleh pengguna. | Recorded automatically by CORE, not by a user. |
| `au.userShort` | {a}… | {a}… |
| `au.noRole` | Tanpa role | No role |
| `au.nPerm` | {a} izin | {a} permissions |
| `au.validUntil` | Berlaku sampai {a} | Valid until {a} |
| `au.deliveryFail` | Email undangan gagal terkirim | The invitation email was not delivered |
| `au.src.bootstrap` | Penyiapan awal | Initial setup |
| `au.syncSum` | {a} izin baru, {b} role baru | {a} new permissions, {b} new roles |
| `au.before` | Role sebelumnya | Previous roles |
| `au.after` | Role sekarang | Current roles |
| `au.added` | Ditambahkan | Added |
| `au.removed` | Dilepas | Removed |
| `au.permNow` | Izin sekarang ({a}) | Permissions now ({a}) |
| `au.permFirst` | Izin awal ({a}) | Initial permissions ({a}) |
| `au.reason` | Alasan | Reason |
| `au.validTo` | Berlaku sampai | Valid until |
| `au.note` | Catatan | Note |
| `au.acceptedNote` | Akun dibuat dari undangan. Penerima belum punya role sampai admin memberikannya. | The account was created from the invitation. It has no role until an admin gives one. |
| `au.deliveryNote` | Email undangan tidak bisa dikirim, jadi undangan langsung dibatalkan. Periksa alamat email, lalu undang lagi. | The invitation email couldn’t be sent, so the invitation was cancelled right away. Check the email address, then invite again. |
| `au.source` | Sumber | Source |
| `au.sync.cp` | Izin baru | New permissions |
| `au.sync.cr` | Role baru | New roles |
| `au.sync.ur` | Role diperbarui | Updated roles |
| `au.sync.rp` | Izin diganti nama | Renamed permissions |
| `au.sync.ad` | Izin bawaan Admin | Admin default permissions |
| `au.entry` | ID catatan | Entry ID |
| `au.noNames` | Nama pengguna tidak ditampilkan karena Anda tidak punya izin melihat pengguna. | User names are hidden because you can’t view users. |
| `au.emptyT` | Belum ada catatan | No entries yet |
| `au.emptyB` | Perubahan role, izin, pengguna, dan undangan akan tercatat di sini. | Changes to roles, permissions, users, and invitations are recorded here. |
| `au.noneT` | Tidak ada catatan yang cocok | No matching entries |
| `au.noneB` | Ubah filter atau rentang waktu. | Change the filters or the time range. |
| `au.clear` | Hapus filter | Clear filters |
| `au.errT` | Audit akses belum bisa dimuat | The access audit couldn’t be loaded |
| `au.errB` | Periksa koneksi internet, lalu klik Coba lagi. | Check the internet connection, then click Try again. |

## Permission labels (roles editor, audit details)

| Slug | ID | EN |
|---|---|---|
| `users.read` | Lihat pengguna | Read users |
| `users.invite` | Undang pengguna | Invite users |
| `users.roles.manage` | Ubah role pengguna | Manage user roles |
| `users.lifecycle.manage` | Nonaktifkan dan aktifkan pengguna | Deactivate and reactivate users |
| `roles.read` | Lihat role | Read roles |
| `roles.create` | Buat role | Create roles |
| `roles.update` | Ubah nama dan status role | Update roles |
| `roles.delete` | Nonaktifkan role | Deactivate roles |
| `roles.permissions.manage` | Atur izin role | Manage role permissions |
| `permissions.read` | Lihat daftar izin | Read permissions |
| `authorization.audit.read` | Lihat audit akses | Read authorization audit logs |
| `clients.read` | Lihat klien | Read clients |
| `clients.manage` | Kelola klien | Manage clients |
| `clients.lifecycle.manage` | Kelola siklus klien | Manage client lifecycle |

## Shared texts the task 09 report listed as missing (added 2026-12-02)

Texts with a new wording below replace the current one. Texts from that report that are not listed here are accepted as they are; task 10 reports their exact current ID and EN wording so the tables can record them.

| Key | ID | EN |
|---|---|---|
| `nav.home` | Beranda | Home |
| `nav.audit` | Audit akses | Access audit |
| `shell.mainNav` | Navigasi utama | Main navigation |
| `shell.openMenu` | Buka menu | Open menu |
| `shell.closeMenu` | Tutup menu | Close menu |
| `shell.accountMenu` | Menu akun | Account menu |
| `shell.langId` / `shell.langEn` | Bahasa Indonesia / English | Bahasa Indonesia / English |
| `shared.optional` | (opsional), after the field label | (optional), after the field label |
| `shared.filterSuffix` | ` · {filter}: {nilai}` after the count | ` · {filter}: {value}` after the count |
| `shared.maxLen` | Maksimal {n} karakter. | Up to {n} characters. |
| `shared.loadB` | Periksa koneksi internet, lalu klik Coba lagi. | Check the internet connection, then click Try again. |
| `iv.loadT` | Daftar undangan belum bisa dimuat | Invitations couldn’t be loaded |
| `us.loadT` | Data pengguna belum bisa dimuat | User data couldn’t be loaded |
| `rp.loadT` | Daftar role belum bisa dimuat | Roles couldn’t be loaded |
| `lg.netErr` | Tidak bisa terhubung / Periksa koneksi internet, lalu coba lagi. | Can’t connect / Check the internet connection, then try again. |
| `iv.srv.accepted` | Undangan sudah diterima / Muat ulang halaman untuk melihat statusnya. | The invitation was already accepted / Reload the page to see its status. |
| `iv.srv.revoked` | Undangan sudah dicabut / Muat ulang halaman untuk melihat statusnya. | The invitation was already revoked / Reload the page to see its status. |
| `iv.srv.changed` | Status undangan baru saja berubah / Muat ulang halaman, lalu coba lagi. | The invitation status just changed / Reload the page, then try again. |
| `rp.group.roles` | Role dan izin | Roles and permissions |
| `rp.group.audit` | Audit | Audit |
| `rp.unused` | Belum dipakai pengguna | Not used by any user |
| `rp.effectNone` | Perubahan berlaku untuk pengguna yang nanti diberi role ini. | Changes apply to users who get this role later. |
| `rp.slugFixed` | {slug} · slug tidak bisa diubah | {slug} · the slug can’t be changed |
| `rp.offNoUsers` | Belum ada pengguna yang memakai role ini, jadi tidak ada akses yang berubah. | No user has this role, so no access changes. |

Every load error uses its title above with `shared.loadB` and a "Coba lagi" button; no user-facing text names "CORE".
