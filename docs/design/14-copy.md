# 14 · Copy pass: EN plurals, untabled texts, error messages — copy

Approved 2026-12-03. No new screen: this table closes the copy debts found after designs 01–13. The authority for every text below, ID and EN; `{n}`, `{m}`, `{name}` mark runtime values. Keys are the core-ui catalog keys (`src/shared/copy/*`, `src/shared/api/error-messages.ts`). Same rules as rule 14: plain verbs, one term per thing (pengguna, klien, bisnis, brand, badan hukum, kontak, role, izin, undangan, jenis usaha), no "CORE" in user text, no em dash.

## A. EN singular and plural

ID texts do not change (Indonesian has no plural form). Each EN count text picks the singular when the number is 1.

| Key | EN for 1 | EN for other numbers |
|---|---|---|
| `users.total` | 1 user | {n} users |
| `users.showing` | Showing {n} of 1 user | Showing {n} of {m} users |
| `users.*.permissionCount` | 1 permission | {n} permissions |
| `clients.total` | 1 client | {n} clients |
| `roles.count` | 1 role | {n} roles |
| `roles.usedBy` | 1 user | {n} users |
| `roles.chosenCount` (plural follows {m}) | {n} of 1 permission chosen | {n} of {m} permissions chosen |
| `roles.appliesNext` (n > 0) | Changes apply right away for 1 user. They don’t need to sign in again. | Changes apply right away for {n} users. They don’t need to sign in again. |
| `roles.deactivateMessage` (n > 0) | 1 user has this role. They stop receiving its permissions right away. The role is kept for history and can be reactivated. | {n} users have this role. They stop receiving its permissions right away. The role is kept for history and can be reactivated. |
| `invitations.total` | 1 invitation | {n} invitations |
| `invitations.hoursLeft` | 1 hour left | {n} hours left |
| `audit.count` | 1 entry | {n} entries |
| `audit.showing` | Showing 1 entry | Showing {n} entries |
| `audit.permissionCount` | 1 permission | {n} permissions |
| `audit` permission diff | +1 permission, −1 permission | +{n} permissions, −{n} permissions |

Check every other EN text that puts a number before a noun the same way, and report any you change.

## B. Texts in the code that no table listed (recorded as they are, one wording fix)

| Key | ID | EN |
|---|---|---|
| `clients.usesClient.address` | Memakai alamat klien | Uses the client address |
| `clients.usesClient.email` | Memakai email klien | Uses the client email |
| `clients.usesClient.phone` | Memakai telepon klien | Uses the client phone |
| `users` change roles `LAST_SUPER_ADMIN` | Tidak bisa disimpan / {name} adalah Super Admin aktif terakhir. Jadikan pengguna lain Super Admin dulu. | Couldn’t save / {name} is the last active Super Admin. Make another user Super Admin first. |
| `users` change roles `ROLE_ASSIGNMENT_FORBIDDEN` | Tidak bisa disimpan / Hanya Super Admin yang bisa memberikan atau mengubah role Super Admin. | Couldn’t save / Only a Super Admin can give or change the Super Admin role. |
| `users` change roles `PERMISSION_NOT_GRANTABLE` | Tidak bisa disimpan / Ada role yang berisi izin yang tidak Anda miliki. | Couldn’t save / A chosen role includes permissions you don’t have. |
| `users` change roles `ROLE_NOT_ASSIGNABLE` (changed: period instead of semicolon) | Daftar role berubah / Ada role yang sudah tidak aktif. Daftar role sudah dimuat ulang, periksa lagi pilihan Anda. | Roles changed / A role is no longer active. The roles were reloaded, so check your choice again. |

## C. Generic error messages (`error-messages.ts`)

Used where a screen has no message of its own for a code. Today the map is Indonesian only, still says "Client", "User", "Permission", "Legal entity", "group" and "server CORE", and lists about 80 codes that core-v2 does not throw yet.

Rules for the task:
- The map becomes **ID and EN**, read from the same display locale as the rest of the copy.
- It keeps **only the codes below** (the ones core-v2 `166cbdb` throws, plus `NETWORK_ERROR`). The other codes are removed; their modules write their own texts when they are designed. A removed code falls back to the HTTP status message.
- Field details: `friendlyDetailMessage` keeps the reason texts below; for any other reason it shows the server text in EN, and `Isian ini belum benar.` in ID (the server text is English).

### C1. Connection, session, server

| Code | ID | EN |
|---|---|---|
| `NETWORK_ERROR` | Tidak bisa terhubung ke server. Periksa koneksi internet, lalu coba lagi. | Can’t reach the server. Check your internet connection, then try again. |
| `BAD_REQUEST` (also 400) | Permintaan tidak bisa diproses. Periksa isian, lalu coba lagi. | The request can’t be processed. Check the form, then try again. |
| `VALIDATION_ERROR` | Ada isian yang belum benar. Periksa kolom yang ditandai. | Some fields need fixing. Check the marked fields. |
| `UNAUTHORIZED` (also 401) | Sesi Anda sudah berakhir. Masuk lagi untuk melanjutkan. | Your session has ended. Sign in again to continue. |
| `FORBIDDEN` (also 403) | Anda tidak punya izin untuk tindakan ini. | You don’t have permission to do this. |
| `NOT_FOUND`, `RESOURCE_NOT_FOUND` (also 404) | Data tidak ditemukan. Muat ulang halaman, mungkin data ini sudah dihapus. | The data wasn’t found. Reload the page. It may have been deleted. |
| `CONFLICT`, `RESOURCE_CONFLICT` (also 409) | Data baru saja berubah. Muat ulang halaman, lalu coba lagi. | The data just changed. Reload the page, then try again. |
| `RELATION_CONFLICT`, `RELATION_CONSTRAINT_VIOLATION` | Data ini masih dipakai data lain, jadi belum bisa diubah atau dihapus. | This data is still used elsewhere, so it can’t be changed or deleted yet. |
| `BUSINESS_RULE_VIOLATION` (also 422) | Tindakan ini tidak diizinkan untuk data ini. | This action isn’t allowed for this data. |
| `METHOD_NOT_ALLOWED` | Tindakan ini tidak tersedia. Muat ulang halaman. | This action isn’t available. Reload the page. |
| `PAYLOAD_TOO_LARGE` (also 413) | Data yang dikirim terlalu besar. | The data you sent is too large. |
| `RATE_LIMITED` (also 429) | Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi. | Too many attempts. Wait a moment, then try again. |
| `TRANSACTION_RETRY_EXHAUSTED`, `DATABASE_CONNECTION_TIMEOUT` | Server sedang sibuk. Coba lagi dalam beberapa detik. | The server is busy. Try again in a few seconds. |
| `INTERNAL_SERVER_ERROR`, `DATABASE_ERROR` (also other 5xx) | Terjadi kesalahan di server. Coba lagi, atau hubungi tim teknis. | Something went wrong on the server. Try again, or contact the tech team. |
| `BAD_GATEWAY`, `SERVICE_UNAVAILABLE` (also 502, 503) | Server sedang tidak bisa dihubungi. Coba lagi dalam beberapa menit. | The server can’t be reached right now. Try again in a few minutes. |
| `GATEWAY_TIMEOUT` (also 504) | Server terlalu lama menjawab. Coba lagi. | The server took too long to answer. Try again. |
| `DATABASE_VALUE_TOO_LONG` | Ada isian yang terlalu panjang. Persingkat, lalu simpan lagi. | A field is too long. Shorten it, then save again. |
| `DATABASE_NULL_CONSTRAINT`, `DATABASE_REQUIRED_VALUE_MISSING`, `DATABASE_REQUIRED_ARGUMENT_MISSING`, `DATABASE_VALIDATION_ERROR` | Ada data wajib yang kosong atau tidak sesuai. Periksa isian, lalu coba lagi. | Required data is missing or invalid. Check the form, then try again. |
| `AUTH_CSRF_INVALID` | Sesi keamanan halaman ini sudah kedaluwarsa. Muat ulang halaman, lalu coba lagi. | This page’s security session has expired. Reload the page, then try again. |
| default (no code, no status match) | Terjadi kesalahan. Coba lagi. | Something went wrong. Try again. |

### C2. Users, roles, invitations

| Code | ID | EN |
|---|---|---|
| `CURRENT_PASSWORD_INVALID` | Kata sandi saat ini salah. | The current password is wrong. |
| `USER_NOT_FOUND` | Pengguna tidak ditemukan. Muat ulang halaman. | The user wasn’t found. Reload the page. |
| `USER_INVALID_TRANSITION` | Status pengguna baru saja berubah. Muat ulang halaman, lalu coba lagi. | The user’s status just changed. Reload the page, then try again. |
| `USER_SELF_DEACTIVATION` | Anda tidak bisa menonaktifkan akun Anda sendiri. | You can’t deactivate your own account. |
| `USER_STATUS_FORBIDDEN` | Anda tidak bisa mengubah status pengguna ini. | You can’t change this user’s status. |
| `USER_IDENTITY_CONFLICT` | Email atau username ini sudah dipakai pengguna lain. | This email or username is already used by another user. |
| `ROLE_NOT_FOUND` | Role tidak ditemukan. Muat ulang halaman. | The role wasn’t found. Reload the page. |
| `ROLE_NOT_ASSIGNABLE` | Role ini sudah tidak aktif, jadi tidak bisa diberikan. | This role is no longer active, so it can’t be given. |
| `ROLE_SLUG_CONFLICT` | Kode role ini sudah dipakai. Pakai kode lain, misalnya FINANCE_2. | This role code is already used. Use another, for example FINANCE_2. |
| `ROLE_SYSTEM_IMMUTABLE` | Bagian ini tidak bisa diubah pada role sistem. | This part of a system role can’t be changed. |
| `ROLE_INACTIVE` | Role ini tidak aktif. Aktifkan lagi dulu. | This role is inactive. Reactivate it first. |
| `ROLE_ASSIGNMENT_FORBIDDEN` | Hanya Super Admin yang bisa memberikan atau mengubah role ini. | Only a Super Admin can give or change this role. |
| `LAST_SUPER_ADMIN` | Harus ada minimal satu Super Admin aktif. Jadikan pengguna lain Super Admin dulu. | At least one active Super Admin is needed. Make another user Super Admin first. |
| `PERMISSION_NOT_FOUND` | Izin ini tidak dikenal. Muat ulang halaman. | This permission isn’t known. Reload the page. |
| `PERMISSION_NOT_GRANTABLE` | Ada izin yang tidak bisa Anda berikan karena Anda sendiri tidak memilikinya. | Some permissions can’t be given because you don’t have them yourself. |
| `INVITATION_NOT_FOUND` | Undangan tidak ditemukan. | The invitation wasn’t found. |
| `INVITATION_ACCESS_FORBIDDEN` | Anda hanya bisa mengelola undangan yang Anda kirim. | You can only manage invitations you sent. |
| `INVITATION_INVALID` | Tautan undangan tidak berlaku atau sudah kedaluwarsa. Minta undangan baru ke admin. | The invitation link isn’t valid or has expired. Ask your admin for a new invitation. |
| `INVITATION_ALREADY_ACCEPTED` | Undangan ini sudah diterima. | This invitation was already accepted. |
| `INVITATION_ALREADY_REVOKED` | Undangan ini sudah dicabut. | This invitation was already revoked. |
| `INVITATION_EMAIL_REGISTERED` | Email ini sudah terdaftar sebagai pengguna. | This email already belongs to a user. |
| `INVITATION_EMAIL_PENDING` | Email ini masih punya undangan yang menunggu. Kirim ulang undangan itu dari daftar Undangan. | This email still has a pending invitation. Resend it from the Invitations list. |
| `INVITATION_DELIVERY_FAILED` | Email undangan belum terkirim. Coba lagi dalam beberapa menit. | The invitation email wasn’t sent. Try again in a few minutes. |

### C3. Clients and master data

| Code | ID | EN |
|---|---|---|
| `CLIENT_NOT_FOUND` | Klien tidak ditemukan. Muat ulang halaman. | The client wasn’t found. Reload the page. |
| `CLIENT_ARCHIVED` | Klien ini sudah diarsipkan, jadi datanya tidak bisa diubah. | This client is archived, so its data can’t be changed. |
| `CLIENT_INVALID_TRANSITION` | Status klien baru saja berubah. Muat ulang halaman, lalu coba lagi. | The client’s status just changed. Reload the page, then try again. |
| `CLIENT_LAST_BUSINESS` | Ini satu-satunya bisnis klien ini. Setiap klien perlu minimal satu bisnis. | This is the client’s only business. Every client needs at least one business. |
| `BUSINESS_NOT_FOUND` | Bisnis tidak ditemukan. Muat ulang halaman. | The business wasn’t found. Reload the page. |
| `BUSINESS_ALIAS_CONFLICT` | Alias bisnis ini sudah dipakai. Pakai alias lain, misalnya NOVA2. | This business alias is already used. Use another, for example NOVA2. |
| `BUSINESS_NOT_EMPTY` | Bisnis ini masih punya brand, kontak, atau badan hukum. | This business still has brands, contacts, or a legal entity. |
| `LEGAL_ENTITY_NOT_FOUND` | Badan hukum tidak ditemukan. Muat ulang halaman. | The legal entity wasn’t found. Reload the page. |
| `LEGAL_ENTITY_ARCHIVED` | Badan hukum ini sudah diarsipkan. Untuk mengubah datanya, aktifkan lagi dulu. | This legal entity is archived. To change its data, reactivate it first. |
| `LEGAL_ENTITY_INVALID_TRANSITION` | Status badan hukum baru saja berubah. Muat ulang halaman, lalu coba lagi. | The legal entity’s status just changed. Reload the page, then try again. |
| `LEGAL_ENTITY_IN_USE` | Bisnis ini sudah punya badan hukum. Satu bisnis hanya bisa punya satu badan hukum. | This business already has a legal entity. A business can have only one. |
| `BRAND_NOT_FOUND` | Brand tidak ditemukan. Muat ulang halaman. | The brand wasn’t found. Reload the page. |
| `BRAND_INVALID_TRANSITION` | Status brand baru saja berubah. Muat ulang halaman, lalu coba lagi. | The brand’s status just changed. Reload the page, then try again. |
| `BRAND_NAME_CONFLICT` | Nama brand ini sudah dipakai di klien ini. Pakai nama lain. | This brand name is already used for this client. Use another name. |
| `BRAND_CONTACTS_NARROWED` | Brand ini masih punya kontak khusus. Ubah atau hapus kontak itu dulu di halaman bisnis. | This brand still has its own contacts. Change or delete them first on the business page. |
| `CLIENT_CONTACT_NOT_FOUND` | Kontak tidak ditemukan. Muat ulang halaman. | The contact wasn’t found. Reload the page. |
| `CLIENT_CONTACT_BRAND_MISMATCH` | Brand yang dipilih sekarang ada di bisnis lain. Muat ulang halaman, lalu pilih lagi Brand yang diurus. | The chosen brand is now in another business. Reload the page, then choose Brand handled again. |
| `CLIENT_CONTACT_EMAIL_REQUIRED` | Penerima tagihan perlu email. Isi email kontak ini dulu. | An invoice recipient needs an email. Add this contact’s email first. |
| `CLIENT_PRIMARY_CONTACT_PROTECTED` | Kontak utama tidak bisa diturunkan atau dihapus. Jadikan kontak lain sebagai kontak utama dulu. | The primary contact can’t be demoted or deleted. Make another contact primary first. |
| `BUSINESS_TYPE_NOT_FOUND` | Jenis usaha tidak ditemukan. Muat ulang halaman. | The business type wasn’t found. Reload the page. |
| `BUSINESS_TYPE_CODE_CONFLICT` | Kode jenis usaha ini sudah dipakai. Pakai kode lain, misalnya SALON_2. | This business type code is already used. Use another, for example SALON_2. |
| `BUSINESS_TYPE_INVALID_TRANSITION` | Status jenis usaha baru saja berubah. Muat ulang halaman, lalu coba lagi. | The business type’s status just changed. Reload the page, then try again. |
| `BUSINESS_TYPE_IN_USE` | Jenis usaha ini masih dipakai brand. Ganti dulu jenis usaha brand yang memakainya. | This business type is still used by brands. First change the business type of those brands. |

### C4. Field reasons

| Reason | ID | EN |
|---|---|---|
| `required` | Wajib diisi. | Required. |
| `DUPLICATE_VALUE` | Nilai ini sudah dipakai. | This value is already used. |
| any other reason | Isian ini belum benar. | the server text, as sent |

`whole_rupiah` is removed (no rupiah field yet).
