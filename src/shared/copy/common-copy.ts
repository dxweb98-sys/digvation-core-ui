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
  }
> = {
  'id-ID': {
    cancel: 'Batal',
    saving: 'Menyimpan…',
    retry: 'Coba lagi',
    optionalTag: 'Opsional',
    optional: (label) => `${label} (opsional)`,
    filterToggle: 'Tampilkan filter',
  },
  'en-US': {
    cancel: 'Cancel',
    saving: 'Saving…',
    retry: 'Try again',
    optionalTag: 'Optional',
    optional: (label) => `${label} (optional)`,
    filterToggle: 'Show filters',
  },
};
