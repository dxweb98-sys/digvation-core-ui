import { COMMON_COPY } from './common-copy';
import { useDisplayLocale } from '../format/locale';

/** Copy of docs/design/05-invitations.html (sections A–F, EN boards I15 and A08). */
const id = {
  title: 'Undangan',
  description: 'Undangan yang sudah dikirim. Untuk mengundang operator baru, klik Undang pengguna di halaman Pengguna.',
  ownOnly: 'Anda hanya melihat undangan yang Anda kirim.',
  search: 'Cari email',
  statusLabel: 'Status',
  /** Appended to the toolbar count while a filter is on: " · Status: Menunggu". */
  activeFilter: (filter: string, value: string) => ` · ${filter}: ${value}`,
  all: 'Semua',
  status: { pending: 'Menunggu', accepted: 'Diterima', expired: 'Kedaluwarsa', revoked: 'Dicabut' },
  total: (n: number) => `${n} undangan`,
  columns: { email: 'Email', status: 'Status', invitedBy: 'Diundang oleh', validity: 'Masa berlaku' },
  invitedBy: (name: string) => `Diundang oleh ${name}`,
  hoursLeft: (n: number) => `${n} jam lagi`,
  underAnHour: 'Kurang dari 1 jam lagi',
  acceptedAt: (at: string) => `Diterima ${at}`,
  revokedAt: (at: string) => `Dicabut ${at}`,
  expiredAt: (at: string) => `Berakhir ${at}`,
  actionsFor: (email: string) => `Aksi untuk ${email}`,
  revoke: 'Cabut undangan',
  giveRoles: 'Beri role',
  viewInUsers: 'Lihat di Pengguna',
  resend: 'Kirim ulang', // iv.mResend
  again: 'Undang lagi', // iv.mAgain (revoked only)
  empty: ['Belum ada undangan', 'Undangan muncul di sini setelah Anda mengundang operator dari halaman Pengguna.'],
  openUsers: 'Buka Pengguna',
  noMatch: ['Tidak ada undangan yang cocok', 'Coba kata kunci atau status lain.'],
  clearFilters: 'Hapus filter',
  loadFailed: ['Daftar undangan belum bisa dimuat', COMMON_COPY['id-ID'].loadBody], // iv.loadT, shared.loadB
  retry: COMMON_COPY['id-ID'].retry,
  userLoadFailed: ['Data pengguna belum bisa dimuat', COMMON_COPY['id-ID'].loadBody] as [string, string], // us.loadT, shared.loadB

  dialog: {
    title: 'Undang pengguna',
    description: 'Tautan pendaftaran sekali pakai dikirim ke email ini.',
    email: 'Email',
    placeholder: 'nama@digvation.id',
    noRole: ['Akun baru tanpa role', 'Setelah undangan diterima, buka menu ⋯ di halaman Undangan atau Pengguna, lalu pilih Beri role.'],
    cancel: COMMON_COPY['id-ID'].cancel,
    send: 'Kirim undangan',
    sending: 'Mengirim…',
    empty: 'Isi email.',
    invalid: 'Email belum benar. Contoh: nama@perusahaan.com',
    errors: {
      INVITATION_EMAIL_REGISTERED: 'Email ini sudah terdaftar sebagai pengguna.',
      INVITATION_EMAIL_PENDING: 'Email ini masih punya undangan yang menunggu.',
    } as Record<string, string>,
    deliveryFailed: ['Undangan tidak terkirim', 'Email gagal dikirim, jadi undangan dibatalkan otomatis. Coba lagi dalam beberapa menit.'],
    sent: (email: string, until: string) => `Undangan dikirim ke ${email}. Berlaku sampai ${until}.`,
  },

  // Resend of docs/design/11-access-followups.html (B, D37); texts from 11-copy.md.
  resendDialog: {
    title: 'Kirim ulang undangan?', // iv.rsT
    message: (email: string) =>
      `Email baru dikirim ke ${email} dan berlaku 24 jam. Tautan di email sebelumnya tidak bisa dipakai lagi.`, // iv.rsB
    cancel: COMMON_COPY['id-ID'].cancel,
    confirm: 'Kirim ulang', // iv.rsBtn
    busy: 'Mengirim…', // iv.rsBusy
    done: (email: string, until: string) => `Undangan dikirim ulang ke ${email}. Berlaku sampai ${until}.`, // iv.resent
    errors: {
      INVITATION_DELIVERY_FAILED: [
        'Email belum terkirim',
        'Undangan tidak berubah dan tautan sebelumnya masih berlaku. Coba lagi dalam beberapa menit.',
      ], // iv.srv.resendFail
      INVITATION_ALREADY_ACCEPTED: ['Status undangan baru saja berubah', 'Muat ulang halaman, lalu coba lagi.'], // iv.srv.changed
      INVITATION_ALREADY_REVOKED: ['Status undangan baru saja berubah', 'Muat ulang halaman, lalu coba lagi.'],
      CONFLICT: ['Status undangan baru saja berubah', 'Muat ulang halaman, lalu coba lagi.'],
    } as Record<string, [string, string]>,
  },

  revokeDialog: {
    title: 'Cabut undangan?',
    message: (email: string) =>
      `Tautan yang dikirim ke ${email} tidak bisa dipakai lagi. Anda bisa mengundang email ini lagi nanti.`,
    cancel: COMMON_COPY['id-ID'].cancel,
    confirm: 'Cabut undangan',
    done: (email: string) => `Undangan untuk ${email} dicabut.`,
    errors: {
      INVITATION_ALREADY_ACCEPTED: ['Undangan sudah diterima', 'Muat ulang halaman untuk melihat statusnya.'], // iv.srv.accepted
      INVITATION_ALREADY_REVOKED: ['Undangan sudah dicabut', 'Muat ulang halaman untuk melihat statusnya.'], // iv.srv.revoked
      CONFLICT: ['Status undangan baru saja berubah', 'Muat ulang halaman, lalu coba lagi.'], // iv.srv.changed
    } as Record<string, [string, string]>,
  },

  accept: {
    checking: 'Memeriksa undangan…',
    title: 'Buat akun Control Center',
    lead: 'Lengkapi data di bawah untuk membuat akun Anda.',
    invitationFor: 'Undangan untuk',
    validUntil: (at: string) => `Berlaku sampai ${at}`,
    fullname: 'Nama lengkap',
    username: 'Username',
    usernameHint: '3–50 karakter: huruf kecil, angka, titik, garis bawah, atau tanda hubung.',
    phone: COMMON_COPY['id-ID'].optional('Nomor telepon'),
    phoneHint: 'Maksimal 30 karakter. Contoh: +6281234567890.',
    password: 'Kata sandi',
    passwordHint: 'Minimal 12 karakter.',
    confirm: 'Ulangi kata sandi',
    submit: 'Buat akun',
    submitting: 'Membuat akun…',
    fullnameEmpty: 'Isi nama lengkap.',
    fullnameLong: COMMON_COPY['id-ID'].maxLength(150),
    usernameInvalid: 'Username hanya boleh huruf kecil, angka, titik, garis bawah, atau tanda hubung (3–50 karakter).',
    usernameTaken: 'Username ini sudah dipakai. Coba yang lain.',
    phoneLong: COMMON_COPY['id-ID'].maxLength(30),
    passwordShort: 'Kata sandi minimal 12 karakter.',
    passwordLong: COMMON_COPY['id-ID'].maxLength(128),
    passwordMismatch: 'Kata sandi belum sama.',
    srvPolicy: ['Kata sandi belum memenuhi aturan', 'Jangan memakai email atau username di dalam kata sandi.'] as [string, string], // ac.srv.policy.*
    // Not on a board: CORE's policy refusal (too common, or holds the email name or username); the profile password tab shows it.
    passwordPolicy: 'Kata sandi ini tidak bisa dipakai. Hindari kata sandi umum dan jangan memuat nama email atau username Anda.',
    unusable: ['Undangan tidak bisa dipakai', 'Tautan ini sudah dipakai, dicabut, atau kedaluwarsa. Minta admin Control Center mengirim undangan baru.'],
    toSignIn: 'Ke halaman masuk',
    done: ['Akun Anda sudah dibuat', 'Masuk dengan username atau email dan kata sandi yang baru Anda buat.'],
    noRole: ['Belum ada role', 'Admin perlu memberi role sebelum Anda bisa membuka halaman di Control Center.'],
    signIn: 'Masuk',
  },

  homeTitle: 'Beranda',
  home: {
    title: 'Akun Anda belum punya role',
    body: 'Minta admin Control Center memberi role. Setelah itu, muat ulang halaman ini.',
    reload: 'Muat ulang',
  },
};

export type InvitationsCopy = typeof id;

const en: InvitationsCopy = {
  title: 'Invitations',
  description: 'Invitations that were sent. To invite a new operator, click Invite user on the Users page.',
  ownOnly: 'You only see invitations you sent.',
  search: 'Search email',
  statusLabel: 'Status',
  activeFilter: (filter, value) => ` · ${filter}: ${value}`,
  all: 'All',
  status: { pending: 'Pending', accepted: 'Accepted', expired: 'Expired', revoked: 'Revoked' },
  total: (n) => (n === 1 ? '1 invitation' : `${n} invitations`),
  columns: { email: 'Email', status: 'Status', invitedBy: 'Invited by', validity: 'Validity' },
  invitedBy: (name) => `Invited by ${name}`,
  hoursLeft: (n) => (n === 1 ? '1 hour left' : `${n} hours left`),
  underAnHour: 'Less than 1 hour left',
  acceptedAt: (at) => `Accepted ${at}`,
  revokedAt: (at) => `Revoked ${at}`,
  expiredAt: (at) => `Expired ${at}`,
  actionsFor: (email) => `Actions for ${email}`,
  revoke: 'Revoke invitation',
  giveRoles: 'Give roles',
  viewInUsers: 'View in Users',
  resend: 'Resend',
  again: 'Invite again',
  empty: ['No invitations yet', 'Invitations show up here after you invite an operator from the Users page.'],
  openUsers: 'Open Users',
  noMatch: ['No matching invitations', 'Try another keyword or status.'],
  clearFilters: 'Clear filters',
  loadFailed: ['Invitations couldn’t be loaded', COMMON_COPY['en-US'].loadBody],
  retry: COMMON_COPY['en-US'].retry,
  userLoadFailed: ['User data couldn’t be loaded', COMMON_COPY['en-US'].loadBody],

  dialog: {
    title: 'Invite user',
    description: 'A one-time sign-up link is sent to this email.',
    email: 'Email',
    placeholder: 'name@digvation.id',
    noRole: ['New accounts have no role', 'After the invitation is accepted, open the ⋯ menu on Invitations or Users and choose Give roles.'],
    cancel: COMMON_COPY['en-US'].cancel,
    send: 'Send invitation',
    sending: 'Sending…',
    empty: 'Enter an email.',
    invalid: 'That email doesn’t look right. For example: name@company.com',
    errors: {
      INVITATION_EMAIL_REGISTERED: 'This email already belongs to a user.',
      INVITATION_EMAIL_PENDING: 'This email already has a pending invitation.',
    },
    deliveryFailed: ['Invitation not sent', 'The email couldn’t be delivered, so the invitation was cancelled. Try again in a few minutes.'],
    sent: (email, until) => `Invitation sent to ${email}. Valid until ${until}.`,
  },

  resendDialog: {
    title: 'Resend the invitation?',
    message: (email) =>
      `A new email goes to ${email} and is valid for 24 hours. The link in the earlier email stops working.`,
    cancel: COMMON_COPY['en-US'].cancel,
    confirm: 'Resend',
    busy: 'Sending…',
    done: (email, until) => `Invitation resent to ${email}. Valid until ${until}.`,
    errors: {
      INVITATION_DELIVERY_FAILED: [
        'Email not sent yet',
        'The invitation is unchanged and the earlier link still works. Try again in a few minutes.',
      ],
      INVITATION_ALREADY_ACCEPTED: ['The invitation status just changed', 'Reload the page, then try again.'],
      INVITATION_ALREADY_REVOKED: ['The invitation status just changed', 'Reload the page, then try again.'],
      CONFLICT: ['The invitation status just changed', 'Reload the page, then try again.'],
    },
  },

  revokeDialog: {
    title: 'Revoke invitation?',
    message: (email) => `The link sent to ${email} will stop working. You can invite this email again later.`,
    cancel: COMMON_COPY['en-US'].cancel,
    confirm: 'Revoke invitation',
    done: (email) => `Invitation for ${email} revoked.`,
    errors: {
      INVITATION_ALREADY_ACCEPTED: ['The invitation was already accepted', 'Reload the page to see its status.'],
      INVITATION_ALREADY_REVOKED: ['The invitation was already revoked', 'Reload the page to see its status.'],
      CONFLICT: ['The invitation status just changed', 'Reload the page, then try again.'],
    },
  },

  accept: {
    checking: 'Checking the invitation…',
    title: 'Create your Control Center account',
    lead: 'Fill in the details below to create your account.',
    invitationFor: 'Invitation for',
    validUntil: (at) => `Valid until ${at}`,
    fullname: 'Full name',
    username: 'Username',
    usernameHint: '3–50 characters: lowercase letters, digits, dot, underscore, or hyphen.',
    phone: COMMON_COPY['en-US'].optional('Phone number'),
    phoneHint: 'Up to 30 characters. Example: +6281234567890.',
    password: 'Password',
    passwordHint: 'At least 12 characters.',
    confirm: 'Repeat password',
    submit: 'Create account',
    submitting: 'Creating account…',
    fullnameEmpty: 'Enter your full name.',
    fullnameLong: COMMON_COPY['en-US'].maxLength(150),
    usernameInvalid: 'Use only lowercase letters, digits, dot, underscore, or hyphen (3–50 characters).',
    usernameTaken: 'This username is taken. Try another.',
    phoneLong: COMMON_COPY['en-US'].maxLength(30),
    passwordShort: 'The password needs at least 12 characters.',
    passwordLong: COMMON_COPY['en-US'].maxLength(128),
    passwordMismatch: 'The passwords don’t match.',
    srvPolicy: ['Password doesn’t meet the rules', 'Don’t use your email or username inside the password.'],
    passwordPolicy: 'This password can’t be used. Avoid common passwords and don’t include your email name or username.',
    unusable: ['This invitation can’t be used', 'The link was already used, revoked, or has expired. Ask a Control Center admin for a new invitation.'],
    toSignIn: 'Go to sign in',
    done: ['Your account is ready', 'Sign in with your username or email and the password you just created.'],
    noRole: ['No role yet', 'An admin needs to give you a role before you can open pages in Control Center.'],
    signIn: 'Sign in',
  },

  homeTitle: 'Home',
  home: {
    title: 'Your account has no role yet',
    body: 'Ask a Control Center admin to give you a role. Then reload this page.',
    reload: 'Reload',
  },
};

export function useInvitationsCopy(): InvitationsCopy {
  return useDisplayLocale() === 'en-US' ? en : id;
}
