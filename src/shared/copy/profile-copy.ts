import { COMMON_COPY } from './common-copy';
import { useDisplayLocale } from '../format/locale';

/** Copy of docs/design/06-profile.html (sections A–D, EN board F15). */
const id = {
  title: 'Profil saya',
  roles: 'Role',
  noRole: 'Belum punya role',
  tabs: { profile: 'Profil', password: 'Kata sandi' },
  cancel: COMMON_COPY['id-ID'].cancel,
  tooMany: ['Terlalu banyak percobaan', 'Tunggu beberapa menit, lalu coba lagi.'] as [string, string],

  fullname: 'Nama lengkap',
  username: 'Username',
  usernameHint: 'Dipakai untuk masuk, bersama email. 3–50 karakter: huruf kecil, angka, titik, garis bawah, atau tanda hubung.',
  phone: COMMON_COPY['id-ID'].optional('Nomor telepon'),
  phoneHint: 'Maksimal 30 karakter. Kosongkan untuk menghapus.',
  save: 'Simpan profil',
  saving: COMMON_COPY['id-ID'].saving,
  saved: 'Profil disimpan.',
  fullnameEmpty: 'Isi nama lengkap.',
  fullnameLong: 'Nama lengkap maksimal 150 karakter.',
  usernameInvalid: 'Username hanya boleh huruf kecil, angka, titik, garis bawah, atau tanda hubung (3–50 karakter).',
  usernameTaken: 'Username ini sudah dipakai. Coba yang lain.',
  phoneLong: 'Nomor telepon maksimal 30 karakter.',

  signOutWarning: ['Anda akan keluar dari semua perangkat', 'Termasuk perangkat ini. Setelah itu, masuk lagi dengan kata sandi baru.'] as [string, string],
  currentPassword: 'Kata sandi saat ini',
  newPassword: 'Kata sandi baru',
  newPasswordHint: 'Minimal 12 karakter. Jangan memuat nama email atau username Anda.',
  confirmPassword: 'Ulangi kata sandi baru',
  change: 'Ganti kata sandi',
  changing: 'Mengganti…',
  currentEmpty: 'Isi kata sandi saat ini.',
  currentWrong: 'Kata sandi saat ini salah.',
  newShort: 'Kata sandi baru minimal 12 karakter.',
  newLong: 'Kata sandi maksimal 128 karakter.',
  newSame: 'Kata sandi baru harus berbeda dari yang sekarang.',
  mismatch: 'Kata sandi belum sama.',
};

export type ProfileCopy = typeof id;

const en: ProfileCopy = {
  title: 'My profile',
  roles: 'Roles',
  noRole: 'No role yet',
  tabs: { profile: 'Profile', password: 'Password' },
  cancel: COMMON_COPY['en-US'].cancel,
  tooMany: ['Too many attempts', 'Wait a few minutes, then try again.'],

  fullname: 'Full name',
  username: 'Username',
  usernameHint: 'Used to sign in, along with your email. 3–50 characters: lowercase letters, digits, dot, underscore, or hyphen.',
  phone: COMMON_COPY['en-US'].optional('Phone number'),
  phoneHint: 'Up to 30 characters. Leave empty to remove it.',
  save: 'Save profile',
  saving: COMMON_COPY['en-US'].saving,
  saved: 'Profile saved.',
  fullnameEmpty: 'Enter your full name.',
  fullnameLong: 'Full name can have at most 150 characters.',
  usernameInvalid: 'Use only lowercase letters, digits, dot, underscore, or hyphen (3–50 characters).',
  usernameTaken: 'This username is taken. Try another.',
  phoneLong: 'Phone number can have at most 30 characters.',

  signOutWarning: ['You will be signed out on every device', 'Including this one. Then sign in again with the new password.'],
  currentPassword: 'Current password',
  newPassword: 'New password',
  newPasswordHint: 'At least 12 characters. Don’t include your email name or username.',
  confirmPassword: 'Repeat new password',
  change: 'Change password',
  changing: 'Changing…',
  currentEmpty: 'Enter your current password.',
  currentWrong: 'The current password is wrong.',
  newShort: 'The new password needs at least 12 characters.',
  newLong: 'A password can have at most 128 characters.',
  newSame: 'The new password must differ from the current one.',
  mismatch: 'The passwords don’t match.',
};

export function useProfileCopy(): ProfileCopy {
  return useDisplayLocale() === 'en-US' ? en : id;
}
