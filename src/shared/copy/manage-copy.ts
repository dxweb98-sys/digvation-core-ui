import { COMMON_COPY } from './common-copy';
import { useDisplayLocale } from '../format/locale';
import type { ContactFlag } from '../../features/clients/client-rules';

type Pair = [string, string];

/**
 * Copy of docs/design/08-manage.html. Texts come from docs/design/07-08-copy.md
 * (keys in the comments); texts shared by every screen come from the shared
 * catalog and are marked so.
 */
const id = {
  cancel: COMMON_COPY['id-ID'].cancel,
  save: 'Simpan', // cl.save
  saving: COMMON_COPY['id-ID'].saving,
  optional: COMMON_COPY['id-ID'].optional,
  required: 'Wajib diisi.', // cl.err.req
  emailInvalid: 'Email belum benar. Contoh: nama@perusahaan.com', // cl.err.email
  phoneInvalid: 'Nomor telepon belum benar. Contoh: 0812 3456 7890.', // cl.err.phone
  phoneHint: 'Contoh: 0812 3456 7890. Awalan 62 atau +62 juga bisa.', // cl.phHint
  clientArchived: ['Klien sudah diarsipkan', 'Muat ulang halaman. Klien yang diarsipkan tidak bisa diubah.'] as Pair, // mg.srv.archived
  statusChanged: ['Status sudah berubah sejak halaman dibuka', 'Muat ulang halaman, lalu coba lagi.'] as Pair, // mg.srv.changed
  reason: 'Alasan', // cl.reason
  reasonHint: 'Dicatat bersama nama Anda dan waktunya.', // cl.reasonHint
  reasonEmpty: 'Tulis alasannya.', // cl.err.r
  moreBrand: 'Aksi lain untuk brand ini', // mg.moreBrand

  business: {
    add: 'Tambah bisnis', // mg.bizAddT, mg.bizAddBtn
    addDescription: (client: string) => `Bisnis baru untuk ${client}.`, // mg.bizAddD
    edit: 'Ubah data bisnis', // mg.bizEditT
    editDescription: (alias: string) => `Alias ${alias} dan kode bisnis tidak bisa diubah.`, // mg.bizEditD
    alias: 'Alias bisnis', // cl.alias
    aliasHint: 'Dipakai di nomor tagihan, contoh INV/2026/12/POSEIDON/00001, dan tidak bisa diubah. Huruf besar, angka, dan tanda hubung, maksimal 20.', // cl.aliasHint
    aliasInvalid: 'Hanya huruf besar, angka, dan tanda hubung, maksimal 20.', // cl.err.alias
    aliasTaken: 'Alias ini sudah dipakai klien lain. Pilih alias lain.', // cl.err.taken
    fallback: ['Kosongkan untuk memakai data klien', 'Alamat, email, atau telepon yang tidak diisi diambil dari data klien.'] as Pair, // mg.fallT, mg.fallB
    address: 'Alamat', // cl.address
    email: 'Email', // cl.email
    phone: 'Telepon', // cl.phone
    notes: 'Catatan', // mg.notes
    added: (alias: string) => `Bisnis ${alias} ditambahkan.`, // mg.bizAdded
    saved: 'Perubahan disimpan.', // mg.saved
    delete: 'Hapus bisnis', // mg.bizDelBtn
    deleteTitle: (alias: string) => `Hapus bisnis ${alias}?`, // mg.bizDelT
    deleteMessage: 'Bisnis ini belum punya brand, kontak, atau badan hukum. Menghapusnya tidak bisa dibatalkan.', // mg.bizDelB
    notEmpty: ['Bisnis tidak bisa dihapus', 'Bisnis ini masih punya brand, kontak, atau badan hukum.'] as Pair, // mg.srv.notEmpty
    lastBusiness: [
      'Bisnis tidak bisa dihapus',
      'Ini satu-satunya bisnis klien ini. Setiap klien perlu minimal satu bisnis.',
    ] as Pair, // mg.srv.lastBiz
    deleted: (alias: string) => `Bisnis ${alias} dihapus.`, // mg.bizDeleted
  },

  legal: {
    register: 'Daftarkan', // mg.leAddBtn
    registerTitle: 'Daftarkan badan hukum', // mg.leAddT
    edit: 'Ubah', // mg.edit
    editTitle: 'Ubah badan hukum', // mg.leEditT
    description: (alias: string) => `Untuk bisnis ${alias}. Setiap bisnis hanya punya satu badan hukum.`, // mg.leD
    name: 'Nama badan hukum', // cl.legalName
    tax: 'NPWP', // cl.tax
    address: 'Alamat badan hukum', // mg.leAddr
    addressHint: 'Kalau diisi, alamat ini dicetak di tagihan.', // mg.leAddrHint
    country: 'Negara', // mg.country
    countryPlaceholder: 'Pilih negara', // mg.countryPh
    countries: { ID: 'ID' } as Record<string, string>, // the ISO code itself, as on board M07
    timezone: 'Zona waktu', // mg.tz
    timezonePlaceholder: 'Pilih zona waktu', // mg.tzPh
    next: ['Berlaku untuk tagihan berikutnya', 'Tagihan yang sudah terbit tidak ikut berubah.'] as Pair, // mg.afterT, mg.afterB
    inUse: ['Bisnis ini sudah punya badan hukum', 'Muat ulang halaman untuk melihatnya.'] as Pair, // mg.srv.leExists
    registered: 'Badan hukum didaftarkan.', // mg.leAdded
    saved: 'Perubahan disimpan.', // mg.saved
    archive: 'Arsipkan', // mg.archBtn
    archiveTitle: 'Arsipkan badan hukum', // mg.leArchT
    archiveMessage: (alias: string) =>
      `Tagihan berikutnya diterbitkan atas nama ${alias}, dengan alamat bisnis atau klien. Tagihan yang sudah terbit tidak ikut berubah.`, // mg.leArchB
    reactivate: 'Aktifkan lagi', // mg.reactBtn
    reactivateTitle: 'Aktifkan lagi badan hukum', // mg.leReactT
    reactivateMessage: 'Tagihan berikutnya kembali atas nama badan hukum ini.', // mg.leReactB
    archivedNote: 'Tagihan berikutnya atas nama alias bisnis. Selama diarsipkan, data badan hukum ini tidak bisa diubah.', // mg.leArchivedNote
    archivedRefusal: [
      'Badan hukum sudah diarsipkan',
      'Muat ulang halaman. Untuk mengubah datanya, aktifkan lagi badan hukum ini dulu.',
    ] as Pair, // mg.srv.leArchived
    archived: 'Badan hukum diarsipkan.', // mg.leArchived
    reactivated: 'Badan hukum aktif lagi.', // mg.leReacted
  },

  brand: {
    add: 'Tambah brand', // mg.brAddT, mg.brAddBtn
    addDescription: (alias: string) => `Brand baru di bisnis ${alias}.`, // mg.brAddD
    edit: 'Ubah brand', // mg.brEditT
    editDescription: (code: string) => `Kode ${code} tidak bisa diubah. Jenis usaha diganti dari menu ⋯ di halaman brand.`, // mg.brEditD
    name: 'Nama brand', // cl.brandName
    nameTaken: 'Klien ini sudah punya brand dengan nama yang sama.', // mg.err.brTaken
    type: 'Jenis usaha', // cl.btype
    typePlaceholder: 'Pilih jenis usaha', // cl.btPh
    typeOther: 'Lainnya…', // cl.other
    typeEmpty: 'Pilih jenis usaha.', // cl.err.bt
    customType: 'Jenis usaha lainnya', // cl.btCustom
    website: 'Website', // cl.website
    description: 'Deskripsi', // cl.desc
    primaryColor: 'Warna utama', // mg.c1
    secondaryColor: 'Warna kedua', // mg.c2
    colorInvalid: 'Tulis warna dalam format #RRGGBB, contoh #0E5FA8.', // mg.err.hex
    added: (name: string) => `Brand ${name} ditambahkan.`, // mg.brAdded
    saved: 'Perubahan disimpan.', // mg.saved
    move: 'Ganti bisnis atau jenis usaha', // mg.moveT
    moveBusiness: 'Bisnis', // mg.toBiz
    moveBusinessPlaceholder: 'Pilih bisnis', // mg.bizPh
    moveNote: [
      'Berlaku untuk tagihan berikutnya', // mg.afterT
      'Tagihan berikutnya untuk brand ini ikut bisnis yang dipilih.', // mg.moveB
    ] as Pair,
    narrowedTitle: 'Brand ini masih punya kontak khusus', // mg.narrowT
    narrowedBody: (alias: string) =>
      `Kontak di bawah hanya mengurus brand ini di bisnis ${alias}. Sebelum pindah, buka bisnis ${alias}, lalu ubah Brand yang diurus menjadi Semua brand di bisnis ini, atau hapus kontaknya.`, // mg.narrowB
    moved: (alias: string) => `Brand sekarang di bisnis ${alias}.`, // mg.moved
    archive: 'Arsipkan brand', // mg.brArchT
    archiveConfirm: 'Arsipkan', // mg.archBtn
    archiveMessage: 'Datanya tetap tersimpan, dan brand bisa diaktifkan lagi kapan saja.', // mg.brArchB
    reactivate: 'Aktifkan lagi brand', // mg.brReactT
    reactivateConfirm: 'Aktifkan lagi', // mg.reactBtn
    reactivateMessage: 'Brand kembali aktif.', // mg.brReactB
    archivedBanner: ['Brand diarsipkan', 'Untuk memakainya lagi, buka menu ⋯ lalu pilih Aktifkan lagi brand.'] as Pair, // mg.brArchivedT, mg.brArchivedB
    archived: 'Brand diarsipkan.', // mg.brArchived
    reactivated: 'Brand aktif lagi.', // mg.brReacted
    manageContacts: 'Kelola di halaman bisnis', // mg.manageContacts
  },

  contact: {
    add: 'Tambah kontak', // mg.ctAddT, mg.ctAddBtn
    edit: 'Ubah kontak', // mg.ctEditT
    description: (alias: string) => `Kontak bisnis ${alias}.`, // mg.ctD
    who: 'Siapa', // mg.secWho
    name: 'Nama', // mg.ctName
    position: 'Jabatan', // mg.pos
    roles: 'Peran kontak', // mg.flags
    rolesHint: 'Boleh pilih lebih dari satu, atau tidak sama sekali.', // mg.flagsHint
    roleCards: {
      primary: ['Kontak utama', 'Dihubungi pertama untuk urusan bisnis ini. Satu per bisnis.'],
      billing: ['Penerima tagihan', 'Tagihan dikirim ke email kontak ini.'],
      technical: ['Kontak teknis', 'Dihubungi untuk urusan server, aplikasi, dan gangguan.'],
      pic: ['PIC layanan', 'Penanggung jawab di sisi klien. Hanya catatan, tidak mengubah tagihan.'],
    } as Record<ContactFlag, Pair>, // mg.role.*
    firstPrimary: 'Kontak pertama otomatis jadi kontak utama.', // mg.pFirst
    alreadyPrimary: 'Sudah utama. Untuk memindahkan, jadikan kontak lain utama.', // mg.pLocked
    reach: 'Cara menghubungi', // mg.secReach
    email: 'Email', // cl.email
    emailBillingHint: 'Wajib, karena kontak ini penerima tagihan.', // mg.emailReq
    emailRequired: 'Penerima tagihan butuh email.', // mg.err.bEmail
    phone: 'Telepon', // cl.phone
    handles: 'Mengurus', // mg.secScope
    brand: 'Brand yang diurus', // mg.forBrand
    allBrands: 'Semua brand di bisnis ini', // mg.allBrands
    brandHint: 'Pilih satu brand bila kontak ini hanya mengurus brand itu.', // mg.forBrandHint
    brandMismatch: 'Brand ini ada di bisnis lain. Pilih brand dari bisnis ini.', // mg.err.brandMismatch
    brandMoved: [
      'Brand sudah pindah bisnis',
      'Brand yang dipilih sekarang ada di bisnis lain. Muat ulang halaman, lalu pilih lagi Brand yang diurus.',
    ] as Pair, // mg.srv.brandMoved
    added: 'Kontak ditambahkan.', // mg.ctAdded
    saved: 'Perubahan disimpan.', // mg.saved
    partial: ['Sebagian perubahan sudah tersimpan', 'Data kontak sudah dimuat ulang. Periksa lagi, lalu simpan bagian yang belum masuk.'] as Pair, // mg.srv.partial
    delete: 'Hapus kontak', // mg.ctDelBtn
    deleteTitle: 'Hapus kontak?', // mg.ctDelT
    deleteMessage: (name: string) =>
      `${name} dihapus dari bisnis ini dan tidak bisa dikembalikan. Tagihan berikutnya dikirim ke penerima tagihan lain, atau ke email bisnis atau klien.`, // mg.ctDelB
    primaryProtected: ['Kontak utama tidak bisa dihapus', 'Jadikan kontak lain sebagai kontak utama dulu, lalu hapus kontak ini.'] as Pair, // mg.srv.primary
    deleted: 'Kontak dihapus.', // mg.ctDeleted
    actions: (name: string) => `Aksi untuk ${name}`, // mg.ctActs
  },
};

export type ManageCopy = typeof id;

const en: ManageCopy = {
  cancel: COMMON_COPY['en-US'].cancel,
  save: 'Save',
  saving: COMMON_COPY['en-US'].saving,
  optional: COMMON_COPY['en-US'].optional,
  required: 'Required.',
  emailInvalid: 'That email doesn’t look right. For example: name@company.com',
  phoneInvalid: 'That phone number doesn’t look right. For example: 0812 3456 7890.',
  phoneHint: 'For example 0812 3456 7890. A 62 or +62 prefix also works.',
  clientArchived: ['The client is archived', 'Reload the page. An archived client can’t be changed.'],
  statusChanged: ['The status changed after this page opened', 'Reload the page, then try again.'],
  reason: 'Reason',
  reasonHint: 'Recorded with your name and the time.',
  reasonEmpty: 'Write the reason.',
  moreBrand: 'More actions for this brand',

  business: {
    add: 'Add business',
    addDescription: (client) => `A new business for ${client}.`,
    edit: 'Edit business details',
    editDescription: (alias) => `The alias ${alias} and the business code can’t be changed.`,
    alias: 'Business alias',
    aliasHint: 'Used in invoice numbers, for example INV/2026/12/POSEIDON/00001, and can’t be changed. Uppercase letters, digits, and hyphens, up to 20.',
    aliasInvalid: 'Use only uppercase letters, digits, and hyphens, up to 20.',
    aliasTaken: 'Another client already uses this alias. Choose another one.',
    fallback: ['Leave empty to use the client details', 'An address, email, or phone left empty comes from the client details.'],
    address: 'Address',
    email: 'Email',
    phone: 'Phone',
    notes: 'Notes',
    added: (alias) => `Business ${alias} added.`,
    saved: 'Changes saved.',
    delete: 'Delete business',
    deleteTitle: (alias) => `Delete business ${alias}?`,
    deleteMessage: 'This business has no brands, contacts, or legal entity. Deleting it can’t be undone.',
    notEmpty: ['The business can’t be deleted', 'This business still has brands, contacts, or a legal entity.'],
    lastBusiness: ['The business can’t be deleted', 'This is the client’s only business. Every client needs at least one business.'],
    deleted: (alias) => `Business ${alias} deleted.`,
  },

  legal: {
    register: 'Register',
    registerTitle: 'Register legal entity',
    edit: 'Edit',
    editTitle: 'Edit legal entity',
    description: (alias) => `For business ${alias}. Each business has one legal entity at most.`,
    name: 'Legal name',
    tax: 'Tax ID',
    address: 'Legal entity address',
    addressHint: 'When filled in, this address is printed on invoices.',
    country: 'Country',
    countryPlaceholder: 'Choose a country',
    countries: { ID: 'ID' },
    timezone: 'Time zone',
    timezonePlaceholder: 'Choose a time zone',
    next: ['Applies to the next invoices', 'Invoices already issued don’t change.'],
    inUse: ['This business already has a legal entity', 'Reload the page to see it.'],
    registered: 'Legal entity registered.',
    saved: 'Changes saved.',
    archive: 'Archive',
    archiveTitle: 'Archive legal entity',
    archiveMessage: (alias) =>
      `The next invoices are issued under ${alias}, with the business or client address. Invoices already issued don’t change.`,
    reactivate: 'Reactivate',
    reactivateTitle: 'Reactivate legal entity',
    reactivateMessage: 'The next invoices are billed to this legal entity again.',
    archivedNote: 'The next invoices are issued under the business alias. While archived, this legal entity can’t be changed.',
    archivedRefusal: ['The legal entity is archived', 'Reload the page. To change its data, reactivate the legal entity first.'],
    archived: 'Legal entity archived.',
    reactivated: 'Legal entity active again.',
  },

  brand: {
    add: 'Add brand',
    addDescription: (alias) => `A new brand in business ${alias}.`,
    edit: 'Edit brand',
    editDescription: (code) => `The code ${code} can’t be changed. Change the business type from the ⋯ menu on the brand page.`,
    name: 'Brand name',
    nameTaken: 'This client already has a brand with this name.',
    type: 'Business type',
    typePlaceholder: 'Choose a business type',
    typeOther: 'Other…',
    typeEmpty: 'Choose a business type.',
    customType: 'Other business type',
    website: 'Website',
    description: 'Description',
    primaryColor: 'Primary color',
    secondaryColor: 'Secondary color',
    colorInvalid: 'Write the colour as #RRGGBB, for example #0E5FA8.',
    added: (name) => `Brand ${name} added.`,
    saved: 'Changes saved.',
    move: 'Change business or business type',
    moveBusiness: 'Business',
    moveBusinessPlaceholder: 'Choose a business',
    moveNote: [
      'Applies to the next invoices',
      'The next invoices for this brand follow the chosen business.',
    ],
    narrowedTitle: 'This brand still has its own contacts',
    narrowedBody: (alias) =>
      `The contacts below handle only this brand in business ${alias}. Before moving, open business ${alias} and set Brand handled to Every brand of this business, or delete the contact.`,
    moved: (alias) => `The brand is now in business ${alias}.`,
    archive: 'Archive brand',
    archiveConfirm: 'Archive',
    archiveMessage: 'Its data is kept, and the brand can be reactivated at any time.',
    reactivate: 'Reactivate brand',
    reactivateConfirm: 'Reactivate',
    reactivateMessage: 'The brand is active again.',
    archivedBanner: ['Brand archived', 'To use it again, open the ⋯ menu and choose Reactivate brand.'],
    archived: 'Brand archived.',
    reactivated: 'Brand active again.',
    manageContacts: 'Manage on the business page',
  },

  contact: {
    add: 'Add contact',
    edit: 'Edit contact',
    description: (alias) => `A contact of business ${alias}.`,
    who: 'Who',
    name: 'Name',
    position: 'Position',
    roles: 'Contact roles',
    rolesHint: 'Choose more than one, or none.',
    roleCards: {
      primary: ['Primary contact', 'Contacted first for this business. One per business.'],
      billing: ['Invoice recipient', 'Invoices are emailed to this contact.'],
      technical: ['Technical contact', 'Contacted about servers, apps, and incidents.'],
      pic: ['Service PIC', 'The person in charge on the client side. A note only; never changes billing.'],
    },
    firstPrimary: 'The first contact is automatically the primary one.',
    alreadyPrimary: 'Already primary. To move it, make another contact primary.',
    reach: 'How to reach',
    email: 'Email',
    emailBillingHint: 'Required, because this contact receives invoices.',
    emailRequired: 'An invoice recipient needs an email.',
    phone: 'Phone',
    handles: 'Handles',
    brand: 'Brand handled',
    allBrands: 'Every brand of this business',
    brandHint: 'Choose one brand when this contact handles that brand only.',
    brandMismatch: 'This brand is in another business. Choose a brand of this business.',
    brandMoved: [
      'The brand moved to another business',
      'The chosen brand is now in another business. Reload the page, then choose Brand handled again.',
    ],
    added: 'Contact added.',
    saved: 'Changes saved.',
    partial: ['Some changes are already saved', 'The contact data has been reloaded. Check it, then save the part that didn’t go through.'],
    delete: 'Delete contact',
    deleteTitle: 'Delete contact?',
    deleteMessage: (name) =>
      `${name} is removed from this business and can’t be restored. The next invoices go to the other invoice recipients, or to the business or client email.`,
    primaryProtected: ['The primary contact can’t be deleted', 'Make another contact the primary contact first, then delete this one.'],
    deleted: 'Contact deleted.',
    actions: (name) => `Actions for ${name}`,
  },
};

export function useManageCopy(): ManageCopy {
  return useDisplayLocale() === 'en-US' ? en : id;
}

/** The time zones the legal entity dialog offers (design 08, section B). */
export const LEGAL_TIMEZONES = ['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura'] as const;
export const LEGAL_COUNTRIES = ['ID'] as const;
