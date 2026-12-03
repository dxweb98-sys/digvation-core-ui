import { getDisplayLocale, type DisplayLocale } from '../format/locale';
import { ApiError, type ApiErrorDetail } from './api-error';
import type { ErrorCode } from './types';

type Localized = Record<DisplayLocale, string>;

/**
 * Operator-facing messages per stable CORE error code, in the display locale
 * (docs/design/14-copy.md, tables C1–C3). CORE's own `message` is meant for
 * developers and is never shown as is. Only the codes core-v2 throws are listed;
 * any other code falls back to the message for its HTTP status.
 */
const MESSAGES: Partial<Record<ErrorCode | 'NETWORK_ERROR', Localized>> = {
  NETWORK_ERROR: { 'id-ID': 'Tidak bisa terhubung ke server. Periksa koneksi internet, lalu coba lagi.', 'en-US': 'Can’t reach the server. Check your internet connection, then try again.' },
  BAD_REQUEST: { 'id-ID': 'Permintaan tidak bisa diproses. Periksa isian, lalu coba lagi.', 'en-US': 'The request can’t be processed. Check the form, then try again.' },
  VALIDATION_ERROR: { 'id-ID': 'Ada isian yang belum benar. Periksa kolom yang ditandai.', 'en-US': 'Some fields need fixing. Check the marked fields.' },
  UNAUTHORIZED: { 'id-ID': 'Sesi Anda sudah berakhir. Masuk lagi untuk melanjutkan.', 'en-US': 'Your session has ended. Sign in again to continue.' },
  FORBIDDEN: { 'id-ID': 'Anda tidak punya izin untuk tindakan ini.', 'en-US': 'You don’t have permission to do this.' },
  NOT_FOUND: { 'id-ID': 'Data tidak ditemukan. Muat ulang halaman, mungkin data ini sudah dihapus.', 'en-US': 'The data wasn’t found. Reload the page. It may have been deleted.' },
  RESOURCE_NOT_FOUND: { 'id-ID': 'Data tidak ditemukan. Muat ulang halaman, mungkin data ini sudah dihapus.', 'en-US': 'The data wasn’t found. Reload the page. It may have been deleted.' },
  CONFLICT: { 'id-ID': 'Data baru saja berubah. Muat ulang halaman, lalu coba lagi.', 'en-US': 'The data just changed. Reload the page, then try again.' },
  RESOURCE_CONFLICT: { 'id-ID': 'Data baru saja berubah. Muat ulang halaman, lalu coba lagi.', 'en-US': 'The data just changed. Reload the page, then try again.' },
  RELATION_CONFLICT: { 'id-ID': 'Data ini masih dipakai data lain, jadi belum bisa diubah atau dihapus.', 'en-US': 'This data is still used elsewhere, so it can’t be changed or deleted yet.' },
  RELATION_CONSTRAINT_VIOLATION: { 'id-ID': 'Data ini masih dipakai data lain, jadi belum bisa diubah atau dihapus.', 'en-US': 'This data is still used elsewhere, so it can’t be changed or deleted yet.' },
  BUSINESS_RULE_VIOLATION: { 'id-ID': 'Tindakan ini tidak diizinkan untuk data ini.', 'en-US': 'This action isn’t allowed for this data.' },
  METHOD_NOT_ALLOWED: { 'id-ID': 'Tindakan ini tidak tersedia. Muat ulang halaman.', 'en-US': 'This action isn’t available. Reload the page.' },
  PAYLOAD_TOO_LARGE: { 'id-ID': 'Data yang dikirim terlalu besar.', 'en-US': 'The data you sent is too large.' },
  RATE_LIMITED: { 'id-ID': 'Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.', 'en-US': 'Too many attempts. Wait a moment, then try again.' },
  TRANSACTION_RETRY_EXHAUSTED: { 'id-ID': 'Server sedang sibuk. Coba lagi dalam beberapa detik.', 'en-US': 'The server is busy. Try again in a few seconds.' },
  DATABASE_CONNECTION_TIMEOUT: { 'id-ID': 'Server sedang sibuk. Coba lagi dalam beberapa detik.', 'en-US': 'The server is busy. Try again in a few seconds.' },
  INTERNAL_SERVER_ERROR: { 'id-ID': 'Terjadi kesalahan di server. Coba lagi, atau hubungi tim teknis.', 'en-US': 'Something went wrong on the server. Try again, or contact the tech team.' },
  DATABASE_ERROR: { 'id-ID': 'Terjadi kesalahan di server. Coba lagi, atau hubungi tim teknis.', 'en-US': 'Something went wrong on the server. Try again, or contact the tech team.' },
  BAD_GATEWAY: { 'id-ID': 'Server sedang tidak bisa dihubungi. Coba lagi dalam beberapa menit.', 'en-US': 'The server can’t be reached right now. Try again in a few minutes.' },
  SERVICE_UNAVAILABLE: { 'id-ID': 'Server sedang tidak bisa dihubungi. Coba lagi dalam beberapa menit.', 'en-US': 'The server can’t be reached right now. Try again in a few minutes.' },
  GATEWAY_TIMEOUT: { 'id-ID': 'Server terlalu lama menjawab. Coba lagi.', 'en-US': 'The server took too long to answer. Try again.' },
  DATABASE_VALUE_TOO_LONG: { 'id-ID': 'Ada isian yang terlalu panjang. Persingkat, lalu simpan lagi.', 'en-US': 'A field is too long. Shorten it, then save again.' },
  DATABASE_NULL_CONSTRAINT: { 'id-ID': 'Ada data wajib yang kosong atau tidak sesuai. Periksa isian, lalu coba lagi.', 'en-US': 'Required data is missing or invalid. Check the form, then try again.' },
  DATABASE_REQUIRED_VALUE_MISSING: { 'id-ID': 'Ada data wajib yang kosong atau tidak sesuai. Periksa isian, lalu coba lagi.', 'en-US': 'Required data is missing or invalid. Check the form, then try again.' },
  DATABASE_REQUIRED_ARGUMENT_MISSING: { 'id-ID': 'Ada data wajib yang kosong atau tidak sesuai. Periksa isian, lalu coba lagi.', 'en-US': 'Required data is missing or invalid. Check the form, then try again.' },
  DATABASE_VALIDATION_ERROR: { 'id-ID': 'Ada data wajib yang kosong atau tidak sesuai. Periksa isian, lalu coba lagi.', 'en-US': 'Required data is missing or invalid. Check the form, then try again.' },
  AUTH_CSRF_INVALID: { 'id-ID': 'Sesi keamanan halaman ini sudah kedaluwarsa. Muat ulang halaman, lalu coba lagi.', 'en-US': 'This page’s security session has expired. Reload the page, then try again.' },
  CURRENT_PASSWORD_INVALID: { 'id-ID': 'Kata sandi saat ini salah.', 'en-US': 'The current password is wrong.' },
  USER_NOT_FOUND: { 'id-ID': 'Pengguna tidak ditemukan. Muat ulang halaman.', 'en-US': 'The user wasn’t found. Reload the page.' },
  USER_INVALID_TRANSITION: { 'id-ID': 'Status pengguna baru saja berubah. Muat ulang halaman, lalu coba lagi.', 'en-US': 'The user’s status just changed. Reload the page, then try again.' },
  USER_SELF_DEACTIVATION: { 'id-ID': 'Anda tidak bisa menonaktifkan akun Anda sendiri.', 'en-US': 'You can’t deactivate your own account.' },
  USER_STATUS_FORBIDDEN: { 'id-ID': 'Anda tidak bisa mengubah status pengguna ini.', 'en-US': 'You can’t change this user’s status.' },
  USER_IDENTITY_CONFLICT: { 'id-ID': 'Email atau username ini sudah dipakai pengguna lain.', 'en-US': 'This email or username is already used by another user.' },
  ROLE_NOT_FOUND: { 'id-ID': 'Role tidak ditemukan. Muat ulang halaman.', 'en-US': 'The role wasn’t found. Reload the page.' },
  ROLE_NOT_ASSIGNABLE: { 'id-ID': 'Role ini sudah tidak aktif, jadi tidak bisa diberikan.', 'en-US': 'This role is no longer active, so it can’t be given.' },
  ROLE_SLUG_CONFLICT: { 'id-ID': 'Slug ini sudah dipakai role lain. Pakai slug lain, misalnya FINANCE_2.', 'en-US': 'Another role already uses this slug. Use another, for example FINANCE_2.' },
  ROLE_SYSTEM_IMMUTABLE: { 'id-ID': 'Bagian ini tidak bisa diubah pada role sistem.', 'en-US': 'This part of a system role can’t be changed.' },
  ROLE_INACTIVE: { 'id-ID': 'Role ini tidak aktif. Aktifkan lagi dulu.', 'en-US': 'This role is inactive. Reactivate it first.' },
  ROLE_ASSIGNMENT_FORBIDDEN: { 'id-ID': 'Hanya Super Admin yang bisa memberikan atau mengubah role ini.', 'en-US': 'Only a Super Admin can give or change this role.' },
  LAST_SUPER_ADMIN: { 'id-ID': 'Harus ada minimal satu Super Admin aktif. Jadikan pengguna lain Super Admin dulu.', 'en-US': 'At least one active Super Admin is needed. Make another user Super Admin first.' },
  PERMISSION_NOT_FOUND: { 'id-ID': 'Izin ini tidak dikenal. Muat ulang halaman.', 'en-US': 'This permission isn’t known. Reload the page.' },
  PERMISSION_NOT_GRANTABLE: { 'id-ID': 'Ada izin yang tidak bisa Anda berikan karena Anda sendiri tidak memilikinya.', 'en-US': 'Some permissions can’t be given because you don’t have them yourself.' },
  INVITATION_NOT_FOUND: { 'id-ID': 'Undangan tidak ditemukan.', 'en-US': 'The invitation wasn’t found.' },
  INVITATION_ACCESS_FORBIDDEN: { 'id-ID': 'Anda hanya bisa mengelola undangan yang Anda kirim.', 'en-US': 'You can only manage invitations you sent.' },
  INVITATION_INVALID: { 'id-ID': 'Tautan undangan tidak berlaku atau sudah kedaluwarsa. Minta undangan baru ke admin.', 'en-US': 'The invitation link isn’t valid or has expired. Ask your admin for a new invitation.' },
  INVITATION_ALREADY_ACCEPTED: { 'id-ID': 'Undangan ini sudah diterima.', 'en-US': 'This invitation was already accepted.' },
  INVITATION_ALREADY_REVOKED: { 'id-ID': 'Undangan ini sudah dicabut.', 'en-US': 'This invitation was already revoked.' },
  INVITATION_EMAIL_REGISTERED: { 'id-ID': 'Email ini sudah terdaftar sebagai pengguna.', 'en-US': 'This email already belongs to a user.' },
  INVITATION_EMAIL_PENDING: { 'id-ID': 'Email ini masih punya undangan yang menunggu. Kirim ulang undangan itu dari daftar Undangan.', 'en-US': 'This email still has a pending invitation. Resend it from the Invitations list.' },
  INVITATION_DELIVERY_FAILED: { 'id-ID': 'Email undangan belum terkirim. Coba lagi dalam beberapa menit.', 'en-US': 'The invitation email wasn’t sent. Try again in a few minutes.' },
  CLIENT_NOT_FOUND: { 'id-ID': 'Klien tidak ditemukan. Muat ulang halaman.', 'en-US': 'The client wasn’t found. Reload the page.' },
  CLIENT_ARCHIVED: { 'id-ID': 'Klien ini sudah diarsipkan, jadi datanya tidak bisa diubah.', 'en-US': 'This client is archived, so its data can’t be changed.' },
  CLIENT_INVALID_TRANSITION: { 'id-ID': 'Status klien baru saja berubah. Muat ulang halaman, lalu coba lagi.', 'en-US': 'The client’s status just changed. Reload the page, then try again.' },
  CLIENT_LAST_BUSINESS: { 'id-ID': 'Ini satu-satunya bisnis klien ini. Setiap klien perlu minimal satu bisnis.', 'en-US': 'This is the client’s only business. Every client needs at least one business.' },
  BUSINESS_NOT_FOUND: { 'id-ID': 'Bisnis tidak ditemukan. Muat ulang halaman.', 'en-US': 'The business wasn’t found. Reload the page.' },
  BUSINESS_ALIAS_CONFLICT: { 'id-ID': 'Alias bisnis ini sudah dipakai. Pakai alias lain, misalnya NOVA2.', 'en-US': 'This business alias is already used. Use another, for example NOVA2.' },
  BUSINESS_NOT_EMPTY: { 'id-ID': 'Bisnis ini masih punya brand, kontak, atau badan hukum.', 'en-US': 'This business still has brands, contacts, or a legal entity.' },
  LEGAL_ENTITY_NOT_FOUND: { 'id-ID': 'Badan hukum tidak ditemukan. Muat ulang halaman.', 'en-US': 'The legal entity wasn’t found. Reload the page.' },
  LEGAL_ENTITY_ARCHIVED: { 'id-ID': 'Badan hukum ini sudah diarsipkan. Untuk mengubah datanya, aktifkan lagi dulu.', 'en-US': 'This legal entity is archived. To change its data, reactivate it first.' },
  LEGAL_ENTITY_INVALID_TRANSITION: { 'id-ID': 'Status badan hukum baru saja berubah. Muat ulang halaman, lalu coba lagi.', 'en-US': 'The legal entity’s status just changed. Reload the page, then try again.' },
  LEGAL_ENTITY_IN_USE: { 'id-ID': 'Bisnis ini sudah punya badan hukum. Satu bisnis hanya bisa punya satu badan hukum.', 'en-US': 'This business already has a legal entity. A business can have only one.' },
  BRAND_NOT_FOUND: { 'id-ID': 'Brand tidak ditemukan. Muat ulang halaman.', 'en-US': 'The brand wasn’t found. Reload the page.' },
  BRAND_INVALID_TRANSITION: { 'id-ID': 'Status brand baru saja berubah. Muat ulang halaman, lalu coba lagi.', 'en-US': 'The brand’s status just changed. Reload the page, then try again.' },
  BRAND_NAME_CONFLICT: { 'id-ID': 'Nama brand ini sudah dipakai di klien ini. Pakai nama lain.', 'en-US': 'This brand name is already used for this client. Use another name.' },
  BRAND_CONTACTS_NARROWED: { 'id-ID': 'Brand ini masih punya kontak khusus. Ubah atau hapus kontak itu dulu di halaman bisnis.', 'en-US': 'This brand still has its own contacts. Change or delete them first on the business page.' },
  CLIENT_CONTACT_NOT_FOUND: { 'id-ID': 'Kontak tidak ditemukan. Muat ulang halaman.', 'en-US': 'The contact wasn’t found. Reload the page.' },
  CLIENT_CONTACT_BRAND_MISMATCH: { 'id-ID': 'Brand yang dipilih sekarang ada di bisnis lain. Muat ulang halaman, lalu pilih lagi Brand yang diurus.', 'en-US': 'The chosen brand is now in another business. Reload the page, then choose Brand handled again.' },
  CLIENT_CONTACT_EMAIL_REQUIRED: { 'id-ID': 'Penerima tagihan perlu email. Isi email kontak ini dulu.', 'en-US': 'An invoice recipient needs an email. Add this contact’s email first.' },
  CLIENT_PRIMARY_CONTACT_PROTECTED: { 'id-ID': 'Kontak utama tidak bisa diturunkan atau dihapus. Jadikan kontak lain sebagai kontak utama dulu.', 'en-US': 'The primary contact can’t be demoted or deleted. Make another contact primary first.' },
  BUSINESS_TYPE_NOT_FOUND: { 'id-ID': 'Jenis usaha tidak ditemukan. Muat ulang halaman.', 'en-US': 'The business type wasn’t found. Reload the page.' },
  BUSINESS_TYPE_CODE_CONFLICT: { 'id-ID': 'Kode jenis usaha ini sudah dipakai. Pakai kode lain, misalnya SALON_2.', 'en-US': 'This business type code is already used. Use another, for example SALON_2.' },
  BUSINESS_TYPE_INVALID_TRANSITION: { 'id-ID': 'Status jenis usaha baru saja berubah. Muat ulang halaman, lalu coba lagi.', 'en-US': 'The business type’s status just changed. Reload the page, then try again.' },
  BUSINESS_TYPE_IN_USE: { 'id-ID': 'Jenis usaha ini masih dipakai brand. Ganti dulu jenis usaha brand yang memakainya.', 'en-US': 'This business type is still used by brands. First change the business type of those brands.' },
};

const STATUS_CODES: Record<number, ErrorCode> = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  413: 'PAYLOAD_TOO_LARGE',
  422: 'BUSINESS_RULE_VIOLATION',
  429: 'RATE_LIMITED',
  502: 'BAD_GATEWAY',
  503: 'SERVICE_UNAVAILABLE',
  504: 'GATEWAY_TIMEOUT',
};

const DEFAULT_MESSAGE: Localized = { 'id-ID': 'Terjadi kesalahan. Coba lagi.', 'en-US': 'Something went wrong. Try again.' };

/** Field reasons with their own wording (14-copy.md, table C4). */
const REASON_MESSAGES: Record<string, Localized> = {
  required: { 'id-ID': 'Wajib diisi.', 'en-US': 'Required.' },
  DUPLICATE_VALUE: { 'id-ID': 'Nilai ini sudah dipakai.', 'en-US': 'This value is already used.' },
};

/** Any other reason: CORE's text is English, so Indonesian gets a generic line. */
const OTHER_REASON_ID = 'Isian ini belum benar.';

export function friendlyErrorMessage(error: unknown, locale: DisplayLocale = getDisplayLocale()): string {
  if (!(error instanceof ApiError)) return DEFAULT_MESSAGE[locale];
  const byCode = error.code ? MESSAGES[error.code] : undefined;
  if (byCode) return byCode[locale];
  const statusCode = STATUS_CODES[error.status] ?? (error.status >= 500 ? 'INTERNAL_SERVER_ERROR' : undefined);
  return statusCode ? MESSAGES[statusCode]![locale] : DEFAULT_MESSAGE[locale];
}

export function friendlyDetailMessage(detail: ApiErrorDetail, locale: DisplayLocale = getDisplayLocale()): string {
  const known = REASON_MESSAGES[detail.reason];
  if (known) return known[locale];
  return locale === 'en-US' ? detail.message : OTHER_REASON_ID;
}

/** Field-level messages keyed by CORE's snake_case field name. */
export function fieldErrors(error: unknown, locale: DisplayLocale = getDisplayLocale()): Record<string, string> {
  if (!(error instanceof ApiError)) return {};
  const result: Record<string, string> = {};
  for (const detail of error.details) {
    if (detail.field && !result[detail.field]) result[detail.field] = friendlyDetailMessage(detail, locale);
  }
  return result;
}

/** Shown under a toast so support can find the request in CORE's logs. */
export function errorReference(error: unknown): string | undefined {
  return error instanceof ApiError && error.requestId ? `Ref: ${error.requestId}` : undefined;
}
