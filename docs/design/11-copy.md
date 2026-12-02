# Copy for design 11 (access follow-ups, core-v2 v1.28 unit A)

Approved 2026-12-02. New and changed texts for designs 02, 05 and 10; everything else stays as in `01-06-copy.md` and `10-copy.md`. Keys are the prototype keys: map them to the catalog and keep the text exactly. `{a}`, `{b}` mark runtime values.

## Users filters (02)

| Key | ID | EN |
|---|---|---|
| `us.fStatus` | Status | Status |
| `us.fRole` | Role | Role |
| `us.allStatus` | Semua status | All statuses |
| `us.allRoles` | Semua role | All roles |
| `us.active` / `us.inactive` (existing) | Aktif / Nonaktif | Active / Inactive |
| toolbar suffix | ` · Status: {nilai}`, ` · Role: {nama}` | ` · Status: {value}`, ` · Role: {name}` |

## Invitations resend (05)

| Key | ID | EN |
|---|---|---|
| `iv.mResend` | Kirim ulang | Resend |
| `iv.mAgain` (renamed, revoked only) | Undang lagi | Invite again |
| `iv.rsT` | Kirim ulang undangan? | Resend the invitation? |
| `iv.rsB` | Email baru dikirim ke {a} dan berlaku 24 jam. Tautan di email sebelumnya tidak bisa dipakai lagi. | A new email goes to {a} and is valid for 24 hours. The link in the earlier email stops working. |
| `iv.rsBtn` | Kirim ulang | Resend |
| `iv.rsBusy` | Mengirim… | Sending… |
| `iv.resent` | Undangan dikirim ulang ke {a}. Berlaku sampai {b}. | Invitation resent to {a}. Valid until {b}. |
| `iv.srv.resendFail` | Email belum terkirim / Undangan tidak berubah dan tautan sebelumnya masih berlaku. Coba lagi dalam beberapa menit. | Email not sent yet / The invitation is unchanged and the earlier link still works. Try again in a few minutes. |
| `iv.srv.changed` | Status undangan baru saja berubah / Muat ulang halaman, lalu coba lagi. | The invitation status just changed / Reload the page, then try again. |

## Access audit (10)

| Key | ID | EN |
|---|---|---|
| `au.ev.INVITATION_RESENT` | Undangan dikirim ulang | Invitation resent |
| `au.permDiff` | +{a} izin, −{b} izin (bagian yang 0 dihilangkan; keduanya 0: "Tanpa perubahan izin") | +{a} permissions, −{b} permissions (drop a zero part; both zero: "No permission change") |
| `au.noPrevPerms` | Izin sebelumnya tidak tercatat (catatan sebelum v1.28). | Earlier permissions were not recorded (entries before v1.28). |
| `au.added` / `au.removed` (existing) | Ditambahkan / Dilepas | Added / Removed |
