import type { DisplayLocale } from '../format/locale';

/**
 * Texts every screen shares (docs/design/01-06-copy.md and 07-08-copy.md keep
 * them out of the per-screen tables): one entry each, so all catalogs say the
 * same thing. `optionalTag` is the standalone field tag of shared/ui/form-fields.
 */
export const COMMON_COPY: Record<
  DisplayLocale,
  {
    cancel: string;
    saving: string;
    retry: string;
    optionalTag: string;
    optional: (label: string) => string;
    /** flt.toggle (01-06-copy.md): the DDataTable filter button, given to DLocalizationProvider. */
    filterToggle: string;
    /** shared.maxLen (10-copy.md). */
    maxLength: (n: number) => string;
    /** shared.loadB (10-copy.md): the body of every load error. */
    loadBody: string;
  }
> = {
  'id-ID': {
    cancel: 'Batal',
    saving: 'Menyimpan…',
    retry: 'Coba lagi',
    optionalTag: '(opsional)', // shared.optional
    optional: (label) => `${label} (opsional)`,
    filterToggle: 'Tampilkan filter',
    maxLength: (n) => `Maksimal ${n} karakter.`,
    loadBody: 'Periksa koneksi internet, lalu klik Coba lagi.',
  },
  'en-US': {
    cancel: 'Cancel',
    saving: 'Saving…',
    retry: 'Try again',
    optionalTag: '(optional)',
    optional: (label) => `${label} (optional)`,
    filterToggle: 'Show filters',
    maxLength: (n) => (n === 1 ? 'Up to 1 character.' : `Up to ${n} characters.`),
    loadBody: 'Check the internet connection, then click Try again.',
  },
};
