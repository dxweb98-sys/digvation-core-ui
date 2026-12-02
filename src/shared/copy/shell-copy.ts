import { useDisplayLocale } from '../format/locale';

/** Shell copy of docs/design/02-users.html (section A and the EN table). */
const id = {
  product: 'Digvation',
  productContext: 'Control Center',
  /** Menu labels by group and by path; anything missing shows its English source label. */
  groups: { Overview: 'Ringkasan', Commercial: 'Komersial', Access: 'Akses', 'Master data': 'Data master' } as Partial<Record<string, string>>,
  items: {
    '/': 'Beranda',
    '/clients': 'Klien',
    '/users': 'Pengguna',
    '/invitations': 'Undangan',
    '/roles': 'Role',
    '/audit': 'Audit akses',
    '/business-types': 'Jenis usaha',
  } as Partial<Record<string, string>>,
  primaryNavigation: 'Navigasi utama',
  openMenu: 'Buka menu',
  closeMenu: 'Tutup menu',
  accountMenu: 'Menu akun',
  myProfile: 'Profil saya',
  language: 'Bahasa',
  languages: { 'id-ID': 'Bahasa Indonesia', 'en-US': 'English' },
  appearance: 'Tampilan',
  logout: 'Keluar',
};

export type ShellCopy = typeof id;

const en: ShellCopy = {
  product: 'Digvation',
  productContext: 'Control Center',
  groups: { Overview: 'Overview', Commercial: 'Commercial', Access: 'Access', 'Master data': 'Master data' },
  items: {
    '/': 'Home',
    '/clients': 'Clients',
    '/users': 'Users',
    '/invitations': 'Invitations',
    '/roles': 'Roles',
    '/audit': 'Access audit',
    '/business-types': 'Business types',
  },
  primaryNavigation: 'Primary navigation',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  accountMenu: 'Account menu',
  myProfile: 'My profile',
  language: 'Language',
  languages: { 'id-ID': 'Bahasa Indonesia', 'en-US': 'English' },
  appearance: 'Appearance',
  logout: 'Log out',
};

export function useShellCopy(): ShellCopy {
  return useDisplayLocale() === 'en-US' ? en : id;
}
