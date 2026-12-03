import { COMMON_COPY } from './common-copy';
import { useDisplayLocale } from '../format/locale';
import type { BillTo, ClientStatus, LifecycleResourceType, Recipients, ResolvedContact } from '../../features/clients/clients-api';
import type { ContactFlag } from '../../features/clients/client-rules';

type Pair = [string, string];
type Source<T extends string> = Record<T, string>;

/**
 * Copy of docs/design/07-clients.html. Texts come from docs/design/07-08-copy.md
 * (keys in the comments); texts shared by every screen come from the shared
 * catalog and are marked so.
 */
const id = {
  title: 'Klien', // cl.title
  description: 'Pelanggan Digvation beserta bisnis, brand, dan data penagihannya.', // cl.lead
  register: 'Daftarkan klien', // cl.register
  search: 'Cari klien, bisnis, atau brand', // cl.search
  statusLabel: 'Status', // cl.cStatus
  all: 'Semua', // cl.all
  status: { DRAFT: 'Draf', ACTIVE: 'Aktif', SUSPENDED: 'Ditangguhkan', ARCHIVED: 'Diarsipkan' } as Record<ClientStatus, string>, // cl.st.*
  recordStatus: { ACTIVE: 'Aktif', ARCHIVED: 'Diarsipkan' } as Record<'ACTIVE' | 'ARCHIVED', string>, // cl.ent.*
  total: (n: number) => `${n} klien`, // cl.count
  // The " · {filter}: {value}" toolbar pattern of 00-foundation.md ("Tabel").
  activeFilter: (filter: string, value: string) => ` · ${filter}: ${value}`,
  columns: {
    client: 'Klien',
    contact: 'Kontak',
    businesses: 'Bisnis',
    activeBrands: 'Brand aktif',
    status: 'Status',
    registered: 'Terdaftar',
    open: 'Buka',
  }, // cl.cClient, cl.cContact, cl.businesses, cl.cBrandsAct, cl.cStatus, cl.cCreated, cl.open
  empty: ['Belum ada klien', 'Klien yang didaftarkan muncul di sini.'] as Pair, // cl.emptyT, cl.emptyB
  noMatch: ['Tidak ada klien yang cocok', 'Coba kata kunci atau status lain.'] as Pair, // cl.noneT, cl.noneB
  clearFilters: 'Hapus filter', // cl.clear
  loadFailed: ['Data gagal dimuat', 'Periksa koneksi internet, lalu klik Coba lagi.'] as Pair, // cl.loadT, cl.loadB
  detailFailed: ['Data gagal dimuat', 'Periksa koneksi internet, lalu klik Coba lagi.'] as Pair, // cl.loadT, cl.loadB
  notFound: ['Klien tidak ditemukan', 'Tautannya mungkin salah, atau datanya sudah dihapus.'] as Pair, // cl.nf.client, cl.nfB
  businessNotFound: ['Bisnis tidak ditemukan', 'Tautannya mungkin salah, atau datanya sudah dihapus.'] as Pair, // cl.nf.biz, cl.nfB
  brandNotFound: ['Brand tidak ditemukan', 'Tautannya mungkin salah, atau datanya sudah dihapus.'] as Pair, // cl.nf.brand, cl.nfB
  brandFailed: ['Data gagal dimuat', 'Periksa koneksi internet, lalu klik Coba lagi.'] as Pair, // cl.loadT, cl.loadB
  retry: COMMON_COPY['id-ID'].retry,
  backToClients: 'Kembali ke Klien', // cl.backToList
  notSet: 'Belum diisi', // cl.none

  statusSince: (at: string) => `Status sejak ${at}`, // cl.since
  history: {
    title: 'Riwayat status', // cl.histT
    type: 'Jenis', // cl.hType
    allTypes: 'Semua jenis', // cl.hAll
    types: { client: 'Klien', brand: 'Brand', legal_entity: 'Badan hukum' } as Record<LifecycleResourceType, string>, // cl.hTypes.*
    columns: { when: 'Waktu', item: 'Data', change: 'Perubahan', reason: 'Alasan', by: 'Oleh' }, // cl.hWhen, cl.hItem, cl.hChange, cl.hReason, cl.hBy
    created: 'Dibuat', // cl.hCreated
    system: (source: string) => `Sistem · ${source}`, // cl.hSys
    count: (n: number) => `${n} perubahan`, // cl.hCount
    empty: ['Belum ada perubahan status', 'Perubahan status klien, brand, dan badan hukum akan tercatat di sini.'] as Pair, // cl.hEmptyT, cl.hEmptyB
    noMatch: ['Tidak ada perubahan untuk jenis ini', 'Pilih jenis lain, atau tampilkan semua jenis.'] as Pair, // cl.hNoneT, cl.hNoneB
    clear: 'Hapus filter', // cl.hClear
    failed: ['Riwayat belum bisa dimuat', 'Muat ulang halaman. Data klien lainnya tetap bisa dipakai.'] as Pair, // cl.hErrT, cl.hErrB
  },
  changeStatus: 'Ubah status', // cl.changeStatus
  edit: 'Ubah data', // cl.edit
  banners: {
    DRAFT: ['Klien masih draf', 'Periksa data klien dan bisnisnya. Kalau sudah benar, klik Ubah status lalu pilih Aktifkan.'], // cl.draftT, cl.draftB
    SUSPENDED: ['Klien ditangguhkan', 'Kalau penangguhan sudah selesai, klik Ubah status lalu pilih Aktifkan lagi.'], // cl.suspT, cl.suspB
    ARCHIVED: ['Klien diarsipkan', 'Data klien tidak bisa diubah. Untuk mengubahnya, klik Ubah status lalu pilih Aktifkan lagi.'], // cl.archT, cl.archB
  } as Partial<Record<ClientStatus, Pair>>,
  businesses: 'Bisnis', // cl.businesses
  businessColumns: { business: 'Bisnis', billedTo: 'Tagihan atas nama', brands: 'Brand', contacts: 'Kontak', open: 'Buka' }, // cl.cAlias, cl.billName, cl.brands, cl.contacts, cl.open
  clientData: 'Data klien', // cl.clientData
  fields: { name: 'Nama klien', email: 'Email', phone: 'Telepon', address: 'Alamat', notes: 'Catatan', registered: 'Terdaftar' }, // cl.fullName, cl.email, cl.phone, cl.address, mg.notes, cl.created

  businessOf: 'Bisnis milik', // cl.bizOf
  billing: 'Penagihan', // cl.billing
  billingRows: { billedTo: 'Tagihan atas nama', address: 'Alamat tagihan', recipients: 'Tagihan dikirim ke', contact: 'Kontak utama' }, // cl.billName, cl.billAddr, cl.sendTo, cl.mainContact
  nameSource: { LEGAL_ENTITY: 'dari badan hukum', ALIAS: 'alias bisnis' } as Source<BillTo['name_source']>, // cl.src.*
  addressSource: { LEGAL_ENTITY: 'dari badan hukum', BUSINESS: 'dari bisnis', CLIENT: 'dari data klien' } as Source<
    NonNullable<BillTo['address_source']>
  >,
  recipientSource: { CONTACTS: 'penerima tagihan bisnis', BUSINESS: 'dari bisnis', CLIENT: 'dari data klien' } as Source<
    Recipients['source']
  >,
  brandRecipients: 'penerima tagihan khusus brand ini', // cl.src.BRANDCONTACTS
  contactSource: { CONTACT: 'dari kontak', BUSINESS: 'dari bisnis', CLIENT: 'dari data klien' } as Source<
    ResolvedContact['email_source']
  >,
  brands: 'Brand', // cl.brands
  noBrands: 'Belum ada brand.', // cl.noBrand
  contacts: 'Kontak', // cl.contacts
  noContacts: 'Belum ada kontak. Yang dipakai email dan telepon bisnis, atau klien kalau kosong.', // cl.noContact
  brandOnly: (name: string) => `Khusus brand ${name}`, // cl.onlyBrand
  noReach: 'Tanpa email dan telepon', // mg.noEmailPhone
  flags: { primary: 'Utama', billing: 'Tagihan', technical: 'Teknis', pic: 'PIC' } as Record<ContactFlag, string>, // cl.flag.*
  legalEntity: 'Badan hukum', // cl.legal
  noLegalEntity: 'Belum ada badan hukum. Tagihan diterbitkan atas nama alias bisnis.', // cl.noLegal
  legalFields: { name: 'Nama badan hukum', tax: 'NPWP', address: 'Alamat badan hukum', status: 'Status' }, // cl.legalName, cl.tax, mg.leAddr, cl.cStatus
  noTax: 'NPWP belum diisi', // cl.noTax
  businessData: 'Data bisnis', // cl.bizData
  // cl.useClient "Memakai {a} klien", {a} = the field name.
  usesClient: { address: 'Memakai alamat klien', email: 'Memakai email klien', phone: 'Memakai telepon klien' },

  brandOf: 'Brand dari bisnis', // cl.brandOf
  brandProfile: 'Profil brand', // cl.brandProfile
  brandFields: { type: 'Jenis usaha', website: 'Website', description: 'Deskripsi', colors: 'Warna' }, // cl.btype, cl.website, cl.desc, cl.colors
  brandBilling: 'Penagihan brand ini', // cl.brandBilling
  brandContacts: 'Kontak khusus brand ini', // cl.brandContacts
  noBrandContacts: 'Belum ada kontak khusus brand ini. Yang dipakai kontak bisnisnya.', // cl.noBrandContact
  business: 'Bisnis', // cl.business
  brandNote: 'Alamat, badan hukum, dan kontak brand ini ikut bisnisnya. Kalau brand perlu alamat atau badan hukum sendiri, pindahkan ke bisnis lain.', // cl.brandNote

  cancel: COMMON_COPY['id-ID'].cancel,
  saving: COMMON_COPY['id-ID'].saving,
  required: 'Wajib diisi.', // cl.err.req
  emailInvalid: 'Email belum benar. Contoh: nama@perusahaan.com', // cl.err.email
  phoneInvalid: 'Nomor telepon belum benar. Contoh: 0812 3456 7890.', // cl.err.phone
  phoneRequired: 'Telepon wajib diisi.', // cl.err.phReq

  registerDialog: {
    title: 'Daftarkan klien', // cl.register
    description: 'Klien dan bisnis pertamanya disimpan sebagai draf. Aktifkan setelah datanya benar.', // cl.regD
    client: 'Klien', // cl.secClient
    name: 'Nama klien', // cl.fullName
    email: 'Email', // cl.email
    phone: 'Telepon', // cl.phone
    phoneHint: 'Contoh: 0812 3456 7890. Awalan 62 atau +62 juga bisa.', // cl.phHint
    address: COMMON_COPY['id-ID'].optional('Alamat'),
    business: 'Bisnis pertama', // cl.secBiz
    alias: 'Alias bisnis', // cl.alias
    aliasHint: 'Dipakai di nomor tagihan, contoh INV/2026/12/POSEIDON/00001, dan tidak bisa diubah. Huruf besar, angka, dan tanda hubung, maksimal 20.', // cl.aliasHint
    aliasInvalid: 'Hanya huruf besar, angka, dan tanda hubung, maksimal 20.', // cl.err.alias
    aliasTaken: 'Alias ini sudah dipakai klien lain. Pilih alias lain.', // cl.err.taken
    legal: COMMON_COPY['id-ID'].optional('Nama badan hukum'), // cl.legalName + "(opsional)"
    legalHint: 'Isi kalau bisnis punya PT atau CV. Nama ini dicetak di tagihan.', // cl.legalHint
    brand: 'Brand pertama', // cl.secBrand
    addBrand: 'Tambahkan brand pertama sekarang', // cl.addBrand
    brandLater: 'Brand bisa ditambahkan nanti dari halaman bisnis.', // cl.noBrandHint
    brandName: 'Nama brand', // cl.brandName
    brandTaken: 'Klien ini sudah punya brand dengan nama yang sama.', // mg.err.brTaken
    businessType: 'Jenis usaha', // cl.btype
    businessTypePlaceholder: 'Pilih jenis usaha', // cl.btPh
    businessTypeOther: 'Lainnya…', // cl.other
    businessTypeEmpty: 'Pilih jenis usaha.', // cl.err.bt
    customType: 'Jenis usaha lainnya', // cl.btCustom
    submit: 'Daftarkan klien', // cl.register
    submitting: 'Mendaftarkan…', // cl.registering
    done: 'Klien didaftarkan sebagai draf.', // cl.registered
  },

  editDialog: {
    title: 'Ubah data klien', // cl.editT
    description: (code: string) => `Kode ${code} tidak bisa diubah.`, // cl.editD
    phoneHint: 'Contoh: 0812 3456 7890. Awalan 62 atau +62 juga bisa. Wajib diisi.', // cl.phHintEdit
    submit: 'Simpan', // cl.save
    done: 'Data klien disimpan.', // cl.saved
  },

  statusDialog: {
    title: 'Ubah status klien', // cl.statusT
    current: 'Status sekarang', // cl.now
    choices: 'Status baru', // cl.newStatus
    options: {
      'DRAFT>ACTIVE': ['Aktifkan', 'Pendaftaran selesai, klien jadi aktif.'],
      'DRAFT>ARCHIVED': ['Batalkan pendaftaran', 'Untuk klien yang batal. Data disimpan dan tidak bisa diubah sampai diaktifkan lagi.'],
      'ACTIVE>SUSPENDED': ['Tangguhkan', 'Hentikan sementara. Data klien tetap bisa diubah.'],
      'ACTIVE>ARCHIVED': ['Arsipkan', 'Untuk klien yang berhenti. Data disimpan dan tidak bisa diubah sampai diaktifkan lagi.'],
      'SUSPENDED>ACTIVE': ['Aktifkan lagi', 'Penangguhan selesai, klien aktif lagi.'],
      'SUSPENDED>ARCHIVED': ['Arsipkan', 'Untuk klien yang berhenti. Data disimpan dan tidak bisa diubah sampai diaktifkan lagi.'],
      'ARCHIVED>ACTIVE': ['Aktifkan lagi', 'Klien kembali aktif dan datanya bisa diubah.'],
    } as Record<string, Pair>, // cl.to.*
    choose: 'Pilih status baru.', // cl.err.to
    reason: 'Alasan', // cl.reason
    reasonPlaceholder: 'mis. Kontrak sudah ditandatangani', // cl.reasonPh
    reasonHint: 'Dicatat bersama nama Anda dan waktunya.', // cl.reasonHint
    reasonEmpty: 'Tulis alasannya.', // cl.err.r
    submit: 'Simpan status', // cl.saveStatus
    changed: ['Status klien sudah berubah sejak halaman dibuka', 'Muat ulang halaman, lalu coba lagi.'] as Pair, // cl.srv.changed
    done: (status: string) => `Status klien menjadi ${status}.`, // cl.statusDone
  },
};

export type ClientsCopy = typeof id;

const en: ClientsCopy = {
  title: 'Clients',
  description: 'Digvation customers with their businesses, brands, and billing details.',
  register: 'Register client',
  search: 'Search clients, businesses, or brands',
  statusLabel: 'Status',
  all: 'All',
  status: { DRAFT: 'Draft', ACTIVE: 'Active', SUSPENDED: 'Suspended', ARCHIVED: 'Archived' },
  recordStatus: { ACTIVE: 'Active', ARCHIVED: 'Archived' },
  total: (n) => (n === 1 ? '1 client' : `${n} clients`),
  activeFilter: (filter, value) => ` · ${filter}: ${value}`,
  columns: {
    client: 'Client',
    contact: 'Contact',
    businesses: 'Businesses',
    activeBrands: 'Active brands',
    status: 'Status',
    registered: 'Registered',
    open: 'Open',
  },
  empty: ['No clients yet', 'Registered clients appear here.'],
  noMatch: ['No matching clients', 'Try another keyword or status.'],
  clearFilters: 'Clear filters',
  loadFailed: ['The data couldn’t be loaded', 'Check the internet connection, then click Try again.'],
  detailFailed: ['The data couldn’t be loaded', 'Check the internet connection, then click Try again.'],
  notFound: ['Client not found', 'The link may be wrong, or the data has been deleted.'],
  businessNotFound: ['Business not found', 'The link may be wrong, or the data has been deleted.'],
  brandNotFound: ['Brand not found', 'The link may be wrong, or the data has been deleted.'],
  brandFailed: ['The data couldn’t be loaded', 'Check the internet connection, then click Try again.'],
  retry: COMMON_COPY['en-US'].retry,
  backToClients: 'Back to Clients',
  notSet: 'Not set',

  statusSince: (at) => `Status since ${at}`,
  history: {
    title: 'Status history',
    type: 'Type',
    allTypes: 'All types',
    types: { client: 'Client', brand: 'Brand', legal_entity: 'Legal entity' },
    columns: { when: 'Time', item: 'Record', change: 'Change', reason: 'Reason', by: 'By' },
    created: 'Created',
    system: (source) => `System · ${source}`,
    count: (n) => (n === 1 ? '1 change' : `${n} changes`),
    empty: ['No status changes yet', 'Status changes of the client, its brands, and its legal entities are recorded here.'],
    noMatch: ['No changes of this type', 'Choose another type, or show all types.'],
    clear: 'Clear filters',
    failed: ['The history can’t be loaded', 'Reload the page. The rest of the client data still works.'],
  },
  changeStatus: 'Change status',
  edit: 'Edit details',
  banners: {
    DRAFT: ['Client is a draft', 'Check the client and business details. When they are right, click Change status and choose Activate.'],
    SUSPENDED: ['Client suspended', 'When the suspension is over, click Change status and choose Reactivate.'],
    ARCHIVED: ['Client archived', 'The client details can’t be changed. To change them, click Change status and choose Reactivate.'],
  },
  businesses: 'Businesses',
  businessColumns: { business: 'Business', billedTo: 'Billed to', brands: 'Brands', contacts: 'Contacts', open: 'Open' },
  clientData: 'Client details',
  fields: { name: 'Client name', email: 'Email', phone: 'Phone', address: 'Address', notes: 'Notes', registered: 'Registered' },

  businessOf: 'Business of',
  billing: 'Billing',
  billingRows: { billedTo: 'Billed to', address: 'Billing address', recipients: 'Invoices go to', contact: 'Main contact' },
  nameSource: { LEGAL_ENTITY: 'from the legal entity', ALIAS: 'business alias' },
  addressSource: { LEGAL_ENTITY: 'from the legal entity', BUSINESS: 'from the business', CLIENT: 'from the client' },
  recipientSource: { CONTACTS: 'business invoice recipients', BUSINESS: 'from the business', CLIENT: 'from the client' },
  brandRecipients: 'invoice recipients for this brand',
  contactSource: { CONTACT: 'from a contact', BUSINESS: 'from the business', CLIENT: 'from the client' },
  brands: 'Brands',
  noBrands: 'No brands yet.',
  contacts: 'Contacts',
  noContacts: 'No contacts yet. The business email and phone are used, or the client’s when empty.',
  brandOnly: (name) => `Only for brand ${name}`,
  noReach: 'No email or phone',
  flags: { primary: 'Primary', billing: 'Invoices', technical: 'Technical', pic: 'PIC' },
  legalEntity: 'Legal entity',
  noLegalEntity: 'No legal entity yet. Invoices are issued under the business alias.',
  legalFields: { name: 'Legal name', tax: 'Tax ID', address: 'Legal entity address', status: 'Status' },
  noTax: 'No tax ID yet',
  businessData: 'Business details',
  usesClient: { address: 'Uses the client address', email: 'Uses the client email', phone: 'Uses the client phone' },

  brandOf: 'Brand of business',
  brandProfile: 'Brand profile',
  brandFields: { type: 'Business type', website: 'Website', description: 'Description', colors: 'Colors' },
  brandBilling: 'Billing for this brand',
  brandContacts: 'Contacts only for this brand',
  noBrandContacts: 'No contacts for this brand only yet. The business contacts are used.',
  business: 'Business',
  brandNote: 'This brand’s address, legal entity, and contacts follow its business. If the brand needs its own address or legal entity, move it to another business.',

  cancel: COMMON_COPY['en-US'].cancel,
  saving: COMMON_COPY['en-US'].saving,
  required: 'Required.',
  emailInvalid: 'That email doesn’t look right. For example: name@company.com',
  phoneInvalid: 'That phone number doesn’t look right. For example: 0812 3456 7890.',
  phoneRequired: 'The phone is required.',

  registerDialog: {
    title: 'Register client',
    description: 'The client and its first business are saved as a draft. Activate it once the details are right.',
    client: 'Client',
    name: 'Client name',
    email: 'Email',
    phone: 'Phone',
    phoneHint: 'For example 0812 3456 7890. A 62 or +62 prefix also works.',
    address: COMMON_COPY['en-US'].optional('Address'),
    business: 'First business',
    alias: 'Business alias',
    aliasHint: 'Used in invoice numbers, for example INV/2026/12/POSEIDON/00001, and can’t be changed. Uppercase letters, digits, and hyphens, up to 20.',
    aliasInvalid: 'Use only uppercase letters, digits, and hyphens, up to 20.',
    aliasTaken: 'Another client already uses this alias. Choose another one.',
    legal: COMMON_COPY['en-US'].optional('Legal name'),
    legalHint: 'Fill in when the business has a PT or CV. This name is printed on invoices.',
    brand: 'First brand',
    addBrand: 'Add the first brand now',
    brandLater: 'Brands can be added later from the business page.',
    brandName: 'Brand name',
    brandTaken: 'This client already has a brand with this name.',
    businessType: 'Business type',
    businessTypePlaceholder: 'Choose a business type',
    businessTypeOther: 'Other…',
    businessTypeEmpty: 'Choose a business type.',
    customType: 'Other business type',
    submit: 'Register client',
    submitting: 'Registering…',
    done: 'Client registered as a draft.',
  },

  editDialog: {
    title: 'Edit client details',
    description: (code) => `The code ${code} can’t be changed.`,
    phoneHint: 'For example 0812 3456 7890. A 62 or +62 prefix also works. Required.',
    submit: 'Save',
    done: 'Client details saved.',
  },

  statusDialog: {
    title: 'Change client status',
    current: 'Current status',
    choices: 'New status',
    options: {
      'DRAFT>ACTIVE': ['Activate', 'Registration is done and the client becomes active.'],
      'DRAFT>ARCHIVED': ['Cancel registration', 'For a client that dropped out. The details are kept and can’t be changed until it is reactivated.'],
      'ACTIVE>SUSPENDED': ['Suspend', 'Pause the client. Its details can still be changed.'],
      'ACTIVE>ARCHIVED': ['Archive', 'For a client that stopped. The details are kept and can’t be changed until it is reactivated.'],
      'SUSPENDED>ACTIVE': ['Reactivate', 'The suspension is over and the client is active again.'],
      'SUSPENDED>ARCHIVED': ['Archive', 'For a client that stopped. The details are kept and can’t be changed until it is reactivated.'],
      'ARCHIVED>ACTIVE': ['Reactivate', 'The client is active again and its details can be changed.'],
    },
    choose: 'Choose the new status.',
    reason: 'Reason',
    reasonPlaceholder: 'e.g. The contract has been signed',
    reasonHint: 'Recorded with your name and the time.',
    reasonEmpty: 'Write the reason.',
    submit: 'Save status',
    changed: ['The client status changed after this page opened', 'Reload the page, then try again.'],
    done: (status) => `The client is now ${status}.`,
  },
};

export function useClientsCopy(): ClientsCopy {
  return useDisplayLocale() === 'en-US' ? en : id;
}
