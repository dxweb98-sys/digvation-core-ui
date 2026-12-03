import { afterEach, describe, expect, it } from 'vitest';
import { setDisplayLocale } from '../format/locale';
import { ApiError } from './api-error';
import { errorReference, fieldErrors, friendlyDetailMessage, friendlyErrorMessage } from './error-messages';

const status = (code: number, errorCode?: ConstructorParameters<typeof ApiError>[2]) =>
  new ApiError('server text', code, errorCode);

describe('friendly error messages', () => {
  afterEach(() => setDisplayLocale('id-ID'));

  it('maps a code of each table to its text in both locales, never CORE’s own text', () => {
    const cases: [ApiError, string, string][] = [
      [status(409, 'AUTH_CSRF_INVALID'),
        'Sesi keamanan halaman ini sudah kedaluwarsa. Muat ulang halaman, lalu coba lagi.',
        'This page’s security session has expired. Reload the page, then try again.'],
      [status(409, 'ROLE_SLUG_CONFLICT'),
        'Slug ini sudah dipakai role lain. Pakai slug lain, misalnya FINANCE_2.',
        'Another role already uses this slug. Use another, for example FINANCE_2.'],
      [status(409, 'BUSINESS_TYPE_IN_USE'),
        'Jenis usaha ini masih dipakai brand. Ganti dulu jenis usaha brand yang memakainya.',
        'This business type is still used by brands. First change the business type of those brands.'],
      [new ApiError('x', 0, 'NETWORK_ERROR'),
        'Tidak bisa terhubung ke server. Periksa koneksi internet, lalu coba lagi.',
        'Can’t reach the server. Check your internet connection, then try again.'],
    ];
    for (const [error, id, en] of cases) {
      expect(friendlyErrorMessage(error, 'id-ID')).toBe(id);
      expect(friendlyErrorMessage(error, 'en-US')).toBe(en);
    }
  });

  it('reads the display locale when none is given', () => {
    const error = status(403, 'FORBIDDEN');
    expect(friendlyErrorMessage(error)).toBe('Anda tidak punya izin untuk tindakan ini.');
    setDisplayLocale('en-US');
    expect(friendlyErrorMessage(error)).toBe('You don’t have permission to do this.');
  });

  it('falls back to the status for a removed code', () => {
    const error = status(409, 'CLIENT_HAS_OPEN_SERVICES');
    expect(friendlyErrorMessage(error, 'id-ID')).toBe('Data baru saja berubah. Muat ulang halaman, lalu coba lagi.');
    expect(friendlyErrorMessage(error, 'en-US')).toBe('The data just changed. Reload the page, then try again.');
  });

  it('maps every status fallback to its table C1 text', () => {
    const fallbacks: [number, string, string][] = [
      [400, 'Permintaan tidak bisa diproses. Periksa isian, lalu coba lagi.', 'The request can’t be processed. Check the form, then try again.'],
      [401, 'Sesi Anda sudah berakhir. Masuk lagi untuk melanjutkan.', 'Your session has ended. Sign in again to continue.'],
      [403, 'Anda tidak punya izin untuk tindakan ini.', 'You don’t have permission to do this.'],
      [404, 'Data tidak ditemukan. Muat ulang halaman, mungkin data ini sudah dihapus.', 'The data wasn’t found. Reload the page. It may have been deleted.'],
      [409, 'Data baru saja berubah. Muat ulang halaman, lalu coba lagi.', 'The data just changed. Reload the page, then try again.'],
      [413, 'Data yang dikirim terlalu besar.', 'The data you sent is too large.'],
      [422, 'Tindakan ini tidak diizinkan untuk data ini.', 'This action isn’t allowed for this data.'],
      [429, 'Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.', 'Too many attempts. Wait a moment, then try again.'],
      [502, 'Server sedang tidak bisa dihubungi. Coba lagi dalam beberapa menit.', 'The server can’t be reached right now. Try again in a few minutes.'],
      [503, 'Server sedang tidak bisa dihubungi. Coba lagi dalam beberapa menit.', 'The server can’t be reached right now. Try again in a few minutes.'],
      [504, 'Server terlalu lama menjawab. Coba lagi.', 'The server took too long to answer. Try again.'],
    ];
    for (const [code, id, en] of fallbacks) {
      expect(friendlyErrorMessage(status(code), 'id-ID')).toBe(id);
      expect(friendlyErrorMessage(status(code), 'en-US')).toBe(en);
    }
  });

  it('treats an unknown 5xx as a server error', () => {
    expect(friendlyErrorMessage(status(507), 'id-ID')).toBe('Terjadi kesalahan di server. Coba lagi, atau hubungi tim teknis.');
    expect(friendlyErrorMessage(status(507), 'en-US')).toBe('Something went wrong on the server. Try again, or contact the tech team.');
  });

  it('gives the default when there is no code and no status match, or no CORE error at all', () => {
    for (const error of [status(418), new Error('boom')]) {
      expect(friendlyErrorMessage(error, 'id-ID')).toBe('Terjadi kesalahan. Coba lagi.');
      expect(friendlyErrorMessage(error, 'en-US')).toBe('Something went wrong. Try again.');
    }
  });

  it('words the field reasons of table C4 in both locales', () => {
    const detail = (reason: string) => ({ field: 'name', reason, message: 'name is too long' });
    expect(friendlyDetailMessage(detail('required'), 'id-ID')).toBe('Wajib diisi.');
    expect(friendlyDetailMessage(detail('required'), 'en-US')).toBe('Required.');
    expect(friendlyDetailMessage(detail('DUPLICATE_VALUE'), 'id-ID')).toBe('Nilai ini sudah dipakai.');
    expect(friendlyDetailMessage(detail('DUPLICATE_VALUE'), 'en-US')).toBe('This value is already used.');
    expect(friendlyDetailMessage(detail('max_length'), 'id-ID')).toBe('Isian ini belum benar.');
    expect(friendlyDetailMessage(detail('max_length'), 'en-US')).toBe('name is too long');
    expect(friendlyDetailMessage(detail('whole_rupiah'), 'id-ID')).toBe('Isian ini belum benar.');
  });

  it('keys field errors by CORE field name', () => {
    const error = new ApiError('invalid', 400, 'VALIDATION_ERROR', [
      { field: 'slug', reason: 'DUPLICATE_VALUE', message: 'slug taken' },
      { field: 'code', reason: 'other', message: 'code is too long' },
      { reason: 'other', message: 'no field' },
    ]);
    expect(fieldErrors(error, 'id-ID')).toEqual({ slug: 'Nilai ini sudah dipakai.', code: 'Isian ini belum benar.' });
    expect(fieldErrors(error, 'en-US')).toEqual({ slug: 'This value is already used.', code: 'code is too long' });
    expect(fieldErrors(new Error('x'))).toEqual({});
  });

  it('exposes the request id as a support reference', () => {
    expect(errorReference(new ApiError('x', 500, undefined, [], 'req-9'))).toBe('Ref: req-9');
    expect(errorReference(new Error('x'))).toBeUndefined();
  });
});
