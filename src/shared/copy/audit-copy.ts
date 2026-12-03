import { COMMON_COPY } from './common-copy';
import { useDisplayLocale, type DisplayLocale } from '../format/locale';

/** The 16 events CORE records (core-v2 audit.record and the two CLI writers), in the filter's order. */
export const AUDIT_EVENTS = [
  'USER_ROLES_UPDATED',
  'ROLE_PERMISSIONS_UPDATED',
  'ROLE_CREATED',
  'ROLE_UPDATED',
  'ROLE_DEACTIVATED',
  'ROLE_REACTIVATED',
  'USER_DEACTIVATED',
  'USER_REACTIVATED',
  'INVITATION_CREATED',
  'INVITATION_RESENT',
  'INVITATION_ACCEPTED',
  'INVITATION_REVOKED',
  'INVITATION_REVOKED_DELIVERY_FAILURE',
  'SUPER_ADMIN_ASSIGNED',
  'SUPER_ADMIN_SEEDED',
  'AUTHORIZATION_CATALOG_SYNCED',
] as const;

export type AuditEvent = (typeof AUDIT_EVENTS)[number];

export const AUDIT_TARGET_TYPES = ['user', 'role', 'invitation', 'authorization_catalog'] as const;
export type AuditTargetType = (typeof AUDIT_TARGET_TYPES)[number];

/** au.ev.* (docs/design/10-copy.md); shared/labels/labels.ts reads the Indonesian ones. */
export const AUDIT_EVENT_LABELS: Record<DisplayLocale, Record<AuditEvent, string>> = {
  'id-ID': {
    USER_ROLES_UPDATED: 'Role pengguna diubah',
    ROLE_PERMISSIONS_UPDATED: 'Izin role diubah',
    ROLE_CREATED: 'Role dibuat',
    ROLE_UPDATED: 'Role diubah',
    ROLE_DEACTIVATED: 'Role dinonaktifkan',
    ROLE_REACTIVATED: 'Role diaktifkan lagi',
    USER_DEACTIVATED: 'Pengguna dinonaktifkan',
    USER_REACTIVATED: 'Pengguna diaktifkan lagi',
    INVITATION_CREATED: 'Undangan dibuat',
    INVITATION_RESENT: 'Undangan dikirim ulang', // design 11
    INVITATION_ACCEPTED: 'Undangan diterima',
    INVITATION_REVOKED: 'Undangan dicabut',
    INVITATION_REVOKED_DELIVERY_FAILURE: 'Undangan batal: email gagal terkirim',
    SUPER_ADMIN_ASSIGNED: 'Super Admin diberikan',
    SUPER_ADMIN_SEEDED: 'Super Admin awal dibuat',
    AUTHORIZATION_CATALOG_SYNCED: 'Katalog izin disinkronkan',
  },
  'en-US': {
    USER_ROLES_UPDATED: 'User roles changed',
    ROLE_PERMISSIONS_UPDATED: 'Role permissions changed',
    ROLE_CREATED: 'Role created',
    ROLE_UPDATED: 'Role changed',
    ROLE_DEACTIVATED: 'Role deactivated',
    ROLE_REACTIVATED: 'Role reactivated',
    USER_DEACTIVATED: 'User deactivated',
    USER_REACTIVATED: 'User reactivated',
    INVITATION_CREATED: 'Invitation created',
    INVITATION_RESENT: 'Invitation resent',
    INVITATION_ACCEPTED: 'Invitation accepted',
    INVITATION_REVOKED: 'Invitation revoked',
    INVITATION_REVOKED_DELIVERY_FAILURE: 'Invitation cancelled: email not delivered',
    SUPER_ADMIN_ASSIGNED: 'Super Admin granted',
    SUPER_ADMIN_SEEDED: 'Initial Super Admin created',
    AUTHORIZATION_CATALOG_SYNCED: 'Permission catalog synced',
  },
};

type Pair = [string, string];

/** Access audit page (docs/design/10-copy.md; keys in the comments). */
const id = {
  title: 'Audit akses', // au.title
  lead: 'Jejak perubahan akses: role, izin, pengguna, dan undangan. Terbaru di atas. Catatan tidak bisa diubah atau dihapus.', // au.lead
  columns: { time: 'Waktu', event: 'Kejadian', actor: 'Pelaku', target: 'Target', details: 'Rincian' }, // au.c*
  count: (n: number) => `${n} catatan`, // au.count
  showing: (n: number) => `Menampilkan ${n} catatan`, // au.showing
  open: (event: string) => `Buka rincian: ${event}`, // au.open
  filters: { event: 'Kejadian', target: 'Target', time: 'Waktu', actor: 'Pelaku' }, // au.fEv, au.fTt, au.fTime, au.fBy
  allEvents: 'Semua kejadian', // au.allEv
  allTargets: 'Semua target', // au.allTt
  allActors: 'Semua pelaku', // au.allBy
  me: 'Saya', // au.byMe
  ranges: { all: 'Semua waktu', d1: '24 jam terakhir', d7: '7 hari terakhir', d30: '30 hari terakhir' }, // au.time.*
  targetTypes: { user: 'Pengguna', role: 'Role', invitation: 'Undangan', authorization_catalog: 'Katalog izin' } as Record<AuditTargetType, string>, // au.tt.*
  events: AUDIT_EVENT_LABELS['id-ID'],
  system: 'Sistem', // au.system
  systemHint: 'Dicatat otomatis oleh CORE, bukan oleh pengguna.', // au.systemHint
  short: (head: string) => `${head}…`, // au.userShort
  noRole: 'Tanpa role', // au.noRole
  permissionCount: (n: number) => `${n} izin`, // au.nPerm
  // au.permDiff (design 11): a zero part is dropped; both zero is "Tanpa perubahan izin".
  permissionDiff: (added: number, removed: number) =>
    [added ? `+${added} izin` : '', removed ? `−${removed} izin` : ''].filter(Boolean).join(', ') || 'Tanpa perubahan izin',
  noPreviousPermissions: 'Izin sebelumnya tidak tercatat (catatan sebelum v1.28).', // au.noPrevPerms
  validUntilSummary: (at: string) => `Berlaku sampai ${at}`, // au.validUntil
  deliveryFailed: 'Email undangan gagal terkirim', // au.deliveryFail
  bootstrap: 'Penyiapan awal', // au.src.bootstrap
  syncSummary: (permissions: number, roles: number) => `${permissions} izin baru, ${roles} role baru`, // au.syncSum
  rows: {
    actor: 'Pelaku', // au.cBy
    target: 'Target', // au.cTarget
    before: 'Role sebelumnya', // au.before
    after: 'Role sekarang', // au.after
    added: 'Ditambahkan', // au.added
    removed: 'Dilepas', // au.removed
    permissionsNow: (n: number) => `Izin sekarang (${n})`, // au.permNow
    permissionsFirst: (n: number) => `Izin awal (${n})`, // au.permFirst
    reason: 'Alasan', // au.reason
    validUntil: 'Berlaku sampai', // au.validTo
    note: 'Catatan', // au.note
    source: 'Sumber', // au.source
    createdPermissions: 'Izin baru', // au.sync.cp
    createdRoles: 'Role baru', // au.sync.cr
    updatedRoles: 'Role diperbarui', // au.sync.ur
    renamedPermissions: 'Izin diganti nama', // au.sync.rp
    adminDefaults: 'Izin bawaan Admin', // au.sync.ad
    entry: 'ID catatan', // au.entry
  },
  acceptedNote: 'Akun dibuat dari undangan. Penerima belum punya role sampai admin memberikannya.', // au.acceptedNote
  deliveryNote: 'Email undangan tidak bisa dikirim, jadi undangan langsung dibatalkan. Periksa alamat email, lalu undang lagi.', // au.deliveryNote
  noNames: 'Catatan lama menampilkan ID pengguna, bukan nama, karena Anda tidak punya izin melihat pengguna.', // au.noNames
  empty: ['Belum ada catatan', 'Perubahan role, izin, pengguna, dan undangan akan tercatat di sini.'] as Pair, // au.emptyT, au.emptyB
  noMatch: ['Tidak ada catatan yang cocok', 'Ubah filter atau rentang waktu.'] as Pair, // au.noneT, au.noneB
  clearFilters: 'Hapus filter', // au.clear
  loadFailed: ['Audit akses belum bisa dimuat', COMMON_COPY['id-ID'].loadBody] as Pair, // au.errT, au.errB
  retry: COMMON_COPY['id-ID'].retry,
  close: 'Tutup', // us.close (01-06-copy.md)
};

export type AuditCopy = typeof id;

const en: AuditCopy = {
  title: 'Access audit',
  lead: 'A trail of access changes: roles, permissions, users, and invitations. Newest first. Entries can’t be changed or deleted.',
  columns: { time: 'Time', event: 'Event', actor: 'Actor', target: 'Target', details: 'Details' },
  count: (n) => (n === 1 ? '1 entry' : `${n} entries`),
  showing: (n) => (n === 1 ? 'Showing 1 entry' : `Showing ${n} entries`),
  open: (event) => `Open details: ${event}`,
  filters: { event: 'Event', target: 'Target', time: 'Time', actor: 'Actor' },
  allEvents: 'All events',
  allTargets: 'All targets',
  allActors: 'All actors',
  me: 'Me',
  ranges: { all: 'Any time', d1: 'Last 24 hours', d7: 'Last 7 days', d30: 'Last 30 days' },
  targetTypes: { user: 'User', role: 'Role', invitation: 'Invitation', authorization_catalog: 'Permission catalog' },
  events: AUDIT_EVENT_LABELS['en-US'],
  system: 'System',
  systemHint: 'Recorded automatically by CORE, not by a user.',
  short: (head) => `${head}…`,
  noRole: 'No role',
  permissionCount: (n) => (n === 1 ? '1 permission' : `${n} permissions`),
  permissionDiff: (added, removed) =>
    [added ? `+${added} ${added === 1 ? 'permission' : 'permissions'}` : '', removed ? `−${removed} ${removed === 1 ? 'permission' : 'permissions'}` : ''].filter(Boolean).join(', ') ||
    'No permission change',
  noPreviousPermissions: 'Earlier permissions were not recorded (entries before v1.28).',
  validUntilSummary: (at) => `Valid until ${at}`,
  deliveryFailed: 'The invitation email was not delivered',
  bootstrap: 'Initial setup',
  syncSummary: (permissions, roles) =>
    `${permissions} new ${permissions === 1 ? 'permission' : 'permissions'}, ${roles} new ${roles === 1 ? 'role' : 'roles'}`,
  rows: {
    actor: 'Actor',
    target: 'Target',
    before: 'Previous roles',
    after: 'Current roles',
    added: 'Added',
    removed: 'Removed',
    permissionsNow: (n) => `Permissions now (${n})`,
    permissionsFirst: (n) => `Initial permissions (${n})`,
    reason: 'Reason',
    validUntil: 'Valid until',
    note: 'Note',
    source: 'Source',
    createdPermissions: 'New permissions',
    createdRoles: 'New roles',
    updatedRoles: 'Updated roles',
    renamedPermissions: 'Renamed permissions',
    adminDefaults: 'Admin default permissions',
    entry: 'Entry ID',
  },
  acceptedNote: 'The account was created from the invitation. It has no role until an admin gives one.',
  deliveryNote: 'The invitation email couldn’t be sent, so the invitation was cancelled right away. Check the email address, then invite again.',
  noNames: 'Older entries show user IDs instead of names, because you can’t view users.',
  empty: ['No entries yet', 'Changes to roles, permissions, users, and invitations are recorded here.'],
  noMatch: ['No matching entries', 'Change the filters or the time range.'],
  clearFilters: 'Clear filters',
  loadFailed: ['The access audit couldn’t be loaded', COMMON_COPY['en-US'].loadBody],
  retry: COMMON_COPY['en-US'].retry,
  close: 'Close',
};

export function useAuditCopy(): AuditCopy {
  return useDisplayLocale() === 'en-US' ? en : id;
}
