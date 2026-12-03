import { COMMON_COPY } from './common-copy';
import { useDisplayLocale } from '../format/locale';

/** Users list and status dialog copy of docs/design/02-users.html (sections B and C, EN table). */
const id = {
  title: 'Pengguna',
  description: 'Akun operator Control Center dan role yang menentukan aksesnya.',
  invite: 'Undang pengguna',
  search: 'Cari nama, email, atau username',
  total: (n: number) => `${n} pengguna`,
  pending: (n: number) => `${n} undangan tertunda`,
  clearSearch: 'Hapus pencarian',
  // Filters of docs/design/11-access-followups.html (A, D39); texts from 11-copy.md.
  statusFilter: 'Status', // us.fStatus
  roleFilter: 'Role', // us.fRole
  allStatuses: 'Semua status', // us.allStatus
  allRoles: 'Semua role', // us.allRoles
  activeFilter: (filter: string, value: string) => ` · ${filter}: ${value}`,
  clearFilters: 'Hapus filter', // iv.clear, au.clear
  columns: { user: 'Pengguna', username: 'Username', roles: 'Role', status: 'Status', created: 'Dibuat' },
  you: 'Anda',
  noRole: 'Tanpa role',
  active: 'Aktif',
  inactive: 'Nonaktif',
  emailUnverified: 'Email belum diverifikasi',
  actionsFor: (name: string) => `Aksi untuk ${name}`,
  changeRoles: 'Ubah role',
  deactivate: 'Nonaktifkan',
  reactivate: 'Aktifkan lagi',
  notForSelf: 'Tidak bisa untuk akun sendiri',
  superAdminOnly: 'Hanya Super Admin yang bisa menonaktifkan Super Admin',
  changeSuperAdminOnly: 'Hanya Super Admin yang bisa mengubah Super Admin',
  changeBeyond: 'Pengguna ini punya izin yang tidak Anda miliki',
  showing: (n: number, total: number) => `Menampilkan ${n} dari ${total} pengguna`,
  noMatch: ['Tidak ada pengguna yang cocok', 'Coba kata kunci lain, atau undang pengguna baru.'],
  loadFailed: ['Daftar pengguna belum bisa dimuat', 'Periksa koneksi internet, lalu klik Coba lagi.'],
  retry: COMMON_COPY['id-ID'].retry,

  deactivateTitle: (name: string) => `Nonaktifkan ${name}?`,
  reactivateTitle: (name: string) => `Aktifkan lagi ${name}?`,
  deactivateBody: (first: string) =>
    `Semua sesi ${first} langsung berakhir, dan ${first} tidak bisa masuk sampai diaktifkan lagi. Role-nya tetap tersimpan.`,
  reactivateBody: (first: string) => `${first} bisa masuk lagi dengan role yang sama seperti sebelumnya.`,
  reason: 'Alasan',
  reasonEmpty: 'Isi alasan.',
  reasonHint: 'Alasan dicatat di audit akses.',
  deactivatePlaceholder: 'Contoh: sudah tidak bekerja di Digvation',
  reactivatePlaceholder: 'Contoh: kembali bertugas',
  cancel: COMMON_COPY['id-ID'].cancel,
  close: 'Tutup',
  saving: COMMON_COPY['id-ID'].saving,
  deactivated: (name: string) => `${name} dinonaktifkan.`,
  reactivated: (name: string) => `${name} diaktifkan lagi.`,
  errors: {
    LAST_SUPER_ADMIN: ['Tidak bisa dinonaktifkan', 'Ini Super Admin aktif terakhir. Jadikan pengguna lain Super Admin dulu.'],
    USER_STATUS_FORBIDDEN: ['Tidak bisa dinonaktifkan', 'Hanya Super Admin yang bisa menonaktifkan Super Admin.'],
    USER_INVALID_TRANSITION: ['Status sudah berubah', 'Pengguna ini sudah dalam status tersebut. Muat ulang daftar.'],
  } as Record<string, [string, string]>,

  /** Change roles dialog: docs/design/03-change-roles.html. */
  roles: {
    title: 'Ubah role',
    description: (name: string, email: string) => `${name} · ${email}`,
    lead: 'Pilih satu atau lebih role. Pengguna mendapat gabungan izin dari semua role yang dipilih.',
    legend: 'Role',
    system: 'Sistem',
    permissionCount: (n: number) => `${n} izin`,
    allPermissions: 'Semua izin',
    lockSuperAdmin: 'Hanya Super Admin yang bisa memberikan role ini.',
    lockBeyond: 'Berisi izin yang tidak Anda miliki.',
    chosen: 'Dipilih:',
    noRole: (first: string) =>
      ['Tanpa role', `Tanpa role, ${first} tidak bisa membuka halaman apa pun setelah masuk.`] as [string, string],
    ownAccount: ['Anda mengubah role sendiri', 'Akses Anda langsung ikut berubah.'] as [string, string],
    nextRequest: (first: string) => `Perubahan langsung berlaku. ${first} tidak perlu masuk ulang.`,
    save: 'Simpan role',
    saved: (name: string) => `Role ${name} diperbarui.`,
    errors: (first: string): Record<string, [string, string]> => ({
      LAST_SUPER_ADMIN: [
        'Tidak bisa disimpan',
        `${first} adalah Super Admin aktif terakhir. Jadikan pengguna lain Super Admin dulu.`,
      ],
      ROLE_ASSIGNMENT_FORBIDDEN: [
        'Tidak bisa disimpan',
        'Hanya Super Admin yang bisa memberikan atau mengubah role Super Admin.',
      ],
      PERMISSION_NOT_GRANTABLE: ['Tidak bisa disimpan', 'Ada role yang berisi izin yang tidak Anda miliki.'],
      ROLE_NOT_ASSIGNABLE: [
        'Daftar role berubah',
        'Ada role yang sudah tidak aktif. Daftar role sudah dimuat ulang, periksa lagi pilihan Anda.',
      ],
    }),
  },
};

export type UsersCopy = typeof id;

const en: UsersCopy = {
  title: 'Users',
  description: 'Control Center operator accounts and the roles that decide their access.',
  invite: 'Invite user',
  search: 'Search name, email, or username',
  total: (n) => (n === 1 ? '1 user' : `${n} users`),
  pending: (n) => (n === 1 ? '1 pending invitation' : `${n} pending invitations`),
  clearSearch: 'Clear search',
  statusFilter: 'Status',
  roleFilter: 'Role',
  allStatuses: 'All statuses',
  allRoles: 'All roles',
  activeFilter: (filter: string, value: string) => ` · ${filter}: ${value}`,
  clearFilters: 'Clear filters',
  columns: { user: 'User', username: 'Username', roles: 'Roles', status: 'Status', created: 'Created' },
  you: 'You',
  noRole: 'No role',
  active: 'Active',
  inactive: 'Inactive',
  emailUnverified: 'Email not verified',
  actionsFor: (name) => `Actions for ${name}`,
  changeRoles: 'Change roles',
  deactivate: 'Deactivate',
  reactivate: 'Reactivate',
  notForSelf: 'Not available for your own account',
  superAdminOnly: 'Only a Super Admin can deactivate a Super Admin',
  changeSuperAdminOnly: 'Only a Super Admin can change a Super Admin',
  changeBeyond: 'This user has permissions you don’t have',
  showing: (n, total) => `Showing ${n} of ${total} ${total === 1 ? 'user' : 'users'}`,
  noMatch: ['No matching users', 'Try another keyword, or invite a new user.'],
  loadFailed: ['Couldn’t load users', 'Check the internet connection, then click Try again.'],
  retry: COMMON_COPY['en-US'].retry,

  deactivateTitle: (name) => `Deactivate ${name}?`,
  reactivateTitle: (name) => `Reactivate ${name}?`,
  deactivateBody: (first) =>
    `All of ${first}’s sessions end right away, and ${first} can’t sign in until reactivated. Their roles are kept.`,
  reactivateBody: (first) => `${first} can sign in again with the same roles as before.`,
  reason: 'Reason',
  reasonEmpty: 'Enter a reason.',
  reasonHint: 'The reason is recorded in the access audit.',
  deactivatePlaceholder: 'For example: no longer works at Digvation',
  reactivatePlaceholder: 'For example: back on duty',
  cancel: COMMON_COPY['en-US'].cancel,
  close: 'Close',
  saving: COMMON_COPY['en-US'].saving,
  deactivated: (name) => `${name} deactivated.`,
  reactivated: (name) => `${name} reactivated.`,
  errors: {
    LAST_SUPER_ADMIN: ['Can’t deactivate', 'This is the last active Super Admin. Make another user Super Admin first.'],
    USER_STATUS_FORBIDDEN: ['Can’t deactivate', 'Only a Super Admin can deactivate a Super Admin.'],
    USER_INVALID_TRANSITION: ['Status already changed', 'This user already has that status. Reload the list.'],
  },

  roles: {
    title: 'Change roles',
    description: (name, email) => `${name} · ${email}`,
    lead: 'Choose one or more roles. The user gets the combined permissions of every role chosen.',
    legend: 'Roles',
    system: 'System',
    permissionCount: (n) => (n === 1 ? '1 permission' : `${n} permissions`),
    allPermissions: 'All permissions',
    lockSuperAdmin: 'Only a Super Admin can give this role.',
    lockBeyond: 'Includes permissions you don’t have.',
    chosen: 'Chosen:',
    noRole: (first) => ['No role', `Without a role, ${first} can’t open any page after signing in.`],
    ownAccount: ['You are changing your own roles', 'Your access changes right away.'],
    nextRequest: (first) => `Changes apply right away. ${first} doesn’t need to sign in again.`,
    save: 'Save roles',
    saved: (name) => `${name}’s roles updated.`,
    errors: (first) => ({
      LAST_SUPER_ADMIN: ['Couldn’t save', `${first} is the last active Super Admin. Make another user Super Admin first.`],
      ROLE_ASSIGNMENT_FORBIDDEN: ['Couldn’t save', 'Only a Super Admin can give or change the Super Admin role.'],
      PERMISSION_NOT_GRANTABLE: ['Couldn’t save', 'A chosen role includes permissions you don’t have.'],
      ROLE_NOT_ASSIGNABLE: ['Roles changed', 'A role is no longer active. The roles were reloaded, so check your choice again.'],
    }),
  },
};

export function useUsersCopy(): UsersCopy {
  return useDisplayLocale() === 'en-US' ? en : id;
}
