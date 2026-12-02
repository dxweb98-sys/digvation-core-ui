import { AUDIT_EVENT_LABELS } from '../copy/audit-copy';

/**
 * The one place constant values become words. Sentences are Indonesian because
 * operators are Indonesian; CORE vocabulary (client, brand, service, product,
 * feature, capability, installation, deployment, manifest, invoice, role, user)
 * and codes operators actually type stay as they are.
 */
const LABELS: Record<string, string> = {
  // Access audit events: au.ev.* of docs/design/10-copy.md.
  ...AUDIT_EVENT_LABELS['id-ID'],
  ACKNOWLEDGED: 'Diakui',
  ACTIVE: 'Aktif',
  ANNUAL: 'Tahunan',
  APPLICATION: 'Aplikasi',
  ARCHIVED: 'Diarsipkan',
  BACKOFFICE: 'Backoffice',
  BILLING: 'Penagihan',
  CACHE: 'Cache',
  CANCELLED: 'Dibatalkan',
  CLAIMED: 'Diambil host',
  CLOSED: 'Ditutup',
  CLIENT: 'Client',
  COMMERCIAL: 'Komersial',
  COMPLETED: 'Selesai',
  COMPLIMENTARY: 'Gratis',
  CONFIRMED: 'Dikonfirmasi',
  CO_TERM_PRORATED: 'Prorata sampai akhir periode',
  CRITICAL: 'Kritis',
  CUSTOM: 'Kustom',
  DATABASE: 'Basis data',
  DECOMMISSIONED: 'Dihentikan',
  DEDICATED: 'Dedicated',
  DEGRADED: 'Terganggu',
  DEPRECATED: 'Usang',
  DEVELOPMENT: 'Development',
  DIGVATION: 'Digvation',
  DOWN: 'Mati',
  DRAFT: 'Draf',
  ENTER_MAINTENANCE: 'Masuk maintenance',
  EXIT_MAINTENANCE: 'Keluar maintenance',
  EXPIRED: 'Kedaluwarsa',
  FAILED: 'Gagal',
  GRANDFATHERED: 'Grandfathered',
  HEALTHY: 'Sehat',
  INACTIVE: 'Nonaktif',
  INFO: 'Info',
  INSTALLATION: 'Instalasi',
  INVENTORY: 'Inventory',
  IN_PROGRESS: 'Berjalan',
  MAINTENANCE: 'Maintenance',
  MANUAL: 'Manual',
  MONTHLY: 'Bulanan',
  NEGOTIATED: 'Hasil negosiasi',
  NONE: 'Tidak ada',
  OPEN: 'Terbuka',
  OPERATIONAL_APP: 'Aplikasi Operational',
  PENDING: 'Menunggu',
  POS: 'POS',
  POS_SALON_APP: 'Aplikasi POS Salon',
  PRIMARY: 'Utama',
  PRODUCTION: 'Production',
  PROMOTIONAL: 'Promosi',
  PROVISIONING: 'Provisioning',
  QUARTERLY: 'Tiga bulanan',
  REDEPLOY: 'Deploy ulang',
  REGISTERED: 'Terdaftar',
  REJECTED: 'Ditolak',
  REQUESTED: 'Diminta',
  RESOLVED: 'Selesai',
  RESTART: 'Restart',
  RETIRED: 'Dipensiunkan',
  REVERSE_PROXY: 'Reverse proxy',
  REVOKED: 'Dicabut',
  RUNNING: 'Berjalan',
  SEMI_ANNUAL: 'Enam bulanan',
  SHARED: 'Shared',
  STAGING: 'Staging',
  START: 'Mulai',
  STOP: 'Hentikan',
  STOPPED: 'Berhenti',
  STORAGE: 'Penyimpanan',
  SUCCESS: 'Berhasil',
  SUSPENDED: 'Ditangguhkan',
  TECHNICAL: 'Teknis',
  TRIAL: 'Trial',
  UNKNOWN: 'Tidak diketahui',
  WARNING: 'Peringatan',
  WHITE_LABEL: 'White label',
  WORKSHOP: 'Workshop',
  /** Statuses of money and machine records, kept beside their badge tone in StatusBadge. */
  ACCEPTED: 'Diterima',
  ENDED: 'Berakhir',
  ISSUED: 'Diterbitkan',
  OUTCOME_UNKNOWN: 'Hasil tidak diketahui',
  OVERDUE: 'Terlambat',
  PAID: 'Lunas',
  PARTIALLY_PAID: 'Sebagian dibayar',
  PLANNED: 'Direncanakan',
  PROPOSED: 'Diusulkan',
  PUBLISHED: 'Dipublikasikan',
  RECORDED: 'Tercatat',
  SCHEDULED: 'Terjadwal',
  SENT: 'Terkirim',
  VOID: 'Dibatalkan',
  invitation: 'Undangan',
  role: 'Role',
  user: 'User',
};

/** Human label for a constant value. An unmapped value is still made readable. */
export function labelFor(value: string | null | undefined): string {
  if (!value) return '';
  const known = LABELS[value];
  if (known) return known;
  const words = value.replaceAll('_', ' ').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const TRANSITIONS: Record<string, string> = {
  ACTIVE: 'Aktifkan',
  ARCHIVED: 'Arsipkan',
  CANCELLED: 'Batalkan',
  DECOMMISSIONED: 'Hentikan',
  DRAFT: 'Kembalikan ke draf',
  PROVISIONING: 'Kembalikan ke provisioning',
  RETIRED: 'Pensiunkan',
  SUSPENDED: 'Tangguhkan',
  TRIAL: 'Mulai trial',
};

/** The action that moves something into a status. */
export function transitionLabel(status: string): string {
  return TRANSITIONS[status] ?? labelFor(status);
}
