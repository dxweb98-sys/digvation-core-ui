import { useDisplayLocale } from '../format/locale';

type Pair = [string, string];

/**
 * Business types master (docs/design/09-copy.md; keys in the comments). Shared
 * texts (Batal, Menyimpan…, Simpan, Coba lagi, load failed) come from the
 * shared catalogs.
 */
const id = {
  title: 'Jenis usaha', // bt.title
  lead: 'Pilihan jenis usaha untuk brand. Hanya label: tidak mengatur izin, harga, atau layanan.', // bt.lead
  add: 'Tambah jenis usaha', // bt.add
  columns: { name: 'Jenis usaha', status: 'Status', updated: 'Diubah', actions: 'Aksi' }, // bt.cName, bt.cStatus, bt.cUpd, bt.cAct
  /** bt.count: the second part drops when nothing is archived. */
  count: (all: number, archived: number) => (archived ? `${all} jenis usaha · ${archived} diarsipkan` : `${all} jenis usaha`),
  status: { ACTIVE: 'Aktif', ARCHIVED: 'Diarsipkan' }, // bt.st.*
  actionsFor: (name: string) => `Aksi untuk ${name}`, // bt.actFor
  rename: 'Ubah nama', // bt.mEdit
  archive: 'Arsipkan', // bt.mArch
  reactivate: 'Aktifkan lagi', // bt.mReact
  emptyTitle: 'Belum ada jenis usaha', // bt.emptyT
  emptyCanAdd:
    'Tambahkan jenis usaha supaya bisa dipilih saat menambah brand. Sampai ada, brand memakai Lainnya… dengan label sendiri.', // bt.emptyB
  emptyReadOnly: 'Jenis usaha yang ditambahkan admin akan tampil di sini.', // bt.emptyRO
  addTitle: 'Tambah jenis usaha', // bt.addT
  addDescription: 'Jenis usaha baru langsung bisa dipilih untuk brand.', // bt.addD
  code: 'Kode', // bt.code
  codePlaceholder: 'BENGKEL', // bt.codePh
  codeHint: 'Huruf, angka, _ atau -, minimal 2 karakter. Disimpan dalam huruf besar dan tidak bisa diubah.', // bt.codeHint
  name: 'Nama', // bt.name
  namePlaceholder: 'Contoh: Bengkel', // bt.namePh
  nameHint: 'Nama ini yang tampil di pilihan jenis usaha brand.', // bt.nameHint
  addButton: 'Tambah', // bt.addBtn
  added: (name: string) => `Jenis usaha ${name} ditambahkan.`, // bt.added
  renameTitle: 'Ubah nama jenis usaha', // bt.editT
  renameDescription: (code: string) => `Kode ${code} tidak bisa diubah.`, // bt.editD
  renameNote: ['Berlaku di semua brand', 'Brand yang memakai jenis usaha ini langsung menampilkan nama baru.'] as Pair, // bt.editNote.*
  saved: 'Nama jenis usaha disimpan.', // bt.saved
  archiveTitle: (name: string) => `Arsipkan ${name}?`, // bt.archT
  archiveBody: 'Jenis usaha ini tidak bisa dipilih lagi untuk brand. Datanya tetap tersimpan dan bisa diaktifkan lagi.', // bt.archB
  archiveButton: 'Arsipkan', // bt.archBtn
  archived: (name: string) => `${name} diarsipkan.`, // bt.archived
  reactivateTitle: (name: string) => `Aktifkan lagi ${name}?`, // bt.reactT
  reactivateBody: 'Jenis usaha ini bisa dipilih lagi untuk brand.', // bt.reactB
  reactivateButton: 'Aktifkan lagi', // bt.reactBtn
  reactivated: (name: string) => `${name} aktif lagi.`, // bt.reacted
  reason: 'Alasan', // bt.reason
  reasonPlaceholder: 'Contoh: digabung ke F&B', // bt.reasonPh
  reasonHint: 'Dicatat bersama nama Anda dan waktunya.', // bt.reasonHint
  required: 'Wajib diisi.', // bt.err.req
  codeInvalid: 'Kode hanya boleh huruf, angka, _ atau -, minimal 2 karakter, dan diawali huruf atau angka.', // bt.err.code
  codeTaken: 'Kode ini sudah dipakai jenis usaha lain. Pilih kode lain.', // bt.err.taken
  reasonEmpty: 'Isi alasannya.', // bt.err.r
  inUse: [
    'Masih dipakai brand',
    'Jenis usaha ini belum bisa diarsipkan. Ganti dulu jenis usaha brand yang memakainya: buka halaman brand, lalu menu ⋯ › Ganti bisnis atau jenis usaha.',
  ] as Pair, // bt.srv.inUse.*
  statusChanged: ['Status sudah berubah sejak halaman dibuka', 'Muat ulang halaman, lalu coba lagi.'] as Pair, // bt.srv.changed.*
};

export type BusinessTypesCopy = typeof id;

const en: BusinessTypesCopy = {
  title: 'Business types',
  lead: 'The business types a brand can choose. A label only: it never sets permissions, prices, or services.',
  add: 'Add business type',
  columns: { name: 'Business type', status: 'Status', updated: 'Updated', actions: 'Actions' },
  count: (all, archived) => (archived ? `${all} business types · ${archived} archived` : `${all} business types`),
  status: { ACTIVE: 'Active', ARCHIVED: 'Archived' },
  actionsFor: (name) => `Actions for ${name}`,
  rename: 'Rename',
  archive: 'Archive',
  reactivate: 'Reactivate',
  emptyTitle: 'No business types yet',
  emptyCanAdd: 'Add business types so they can be chosen when adding a brand. Until then, brands use Other… with their own label.',
  emptyReadOnly: 'Business types added by an admin appear here.',
  addTitle: 'Add business type',
  addDescription: 'A new business type can be chosen for brands right away.',
  code: 'Code',
  codePlaceholder: 'WORKSHOP',
  codeHint: 'Letters, digits, _ or -, at least 2 characters. Stored in uppercase and can’t be changed.',
  name: 'Name',
  namePlaceholder: 'For example: Workshop',
  nameHint: 'This name appears in the business type picker of a brand.',
  addButton: 'Add',
  added: (name) => `Business type ${name} added.`,
  renameTitle: 'Rename business type',
  renameDescription: (code) => `The code ${code} can’t be changed.`,
  renameNote: ['Applies to every brand', 'Brands with this business type show the new name right away.'],
  saved: 'Business type name saved.',
  archiveTitle: (name) => `Archive ${name}?`,
  archiveBody: 'This business type can no longer be chosen for brands. Its data is kept and it can be reactivated.',
  archiveButton: 'Archive',
  archived: (name) => `${name} archived.`,
  reactivateTitle: (name) => `Reactivate ${name}?`,
  reactivateBody: 'This business type can be chosen for brands again.',
  reactivateButton: 'Reactivate',
  reactivated: (name) => `${name} is active again.`,
  reason: 'Reason',
  reasonPlaceholder: 'For example: merged into F&B',
  reasonHint: 'Recorded with your name and the time.',
  required: 'Required.',
  codeInvalid: 'Use letters, digits, _ or -, at least 2 characters, starting with a letter or digit.',
  codeTaken: 'Another business type already uses this code. Choose another one.',
  reasonEmpty: 'Enter a reason.',
  inUse: [
    'Still used by brands',
    'This business type can’t be archived yet. First change the business type of the brands that use it: open the brand page, then the ⋯ menu › Change business or business type.',
  ],
  statusChanged: ['The status changed after this page opened', 'Reload the page, then try again.'],
};

export function useBusinessTypesCopy(): BusinessTypesCopy {
  return useDisplayLocale() === 'en-US' ? en : id;
}
