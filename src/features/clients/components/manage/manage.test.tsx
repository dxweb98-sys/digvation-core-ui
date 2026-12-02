import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Route, Routes, useLocation } from 'react-router';
import { setDisplayLocale } from '../../../../shared/format/locale';
import { brandDetail, business, contact, detail, novaDetail } from '../../../../test/clients-fixtures';
import { envelope, failure, mockFetch, type RecordedCall } from '../../../../test/fetch-mock';
import { renderApp } from '../../../../test/render-app';
import type { ClientDetail, ClientStatus } from '../../clients-api';
import { BrandPage } from '../../pages/brand-page';
import { BusinessPage } from '../../pages/business-page';
import { ClientDetailPage } from '../../pages/client-detail-page';

const TYPES = [
  { id: 'bt-salon', code: 'SALON', name: 'Salon & Beauty', status: 'ACTIVE', created_at: '', updated_at: '' },
  { id: 'bt-retail', code: 'RETAIL', name: 'Retail', status: 'ACTIVE', created_at: '', updated_at: '' },
];

interface Serve {
  permissions?: string[];
  status?: ClientStatus;
  source?: ClientDetail;
  write?: (call: RecordedCall) => Response | undefined;
}

function serve({ permissions = ['*'], status, source = novaDetail(), write }: Serve = {}) {
  const data: ClientDetail = status ? { ...source, client: { ...source.client, status } } : source;
  return mockFetch((call) => {
    const path = new URL(call.url).pathname;
    if (path === '/authorization/me')
      return envelope({ roles: permissions.includes('*') ? ['SUPER_ADMIN'] : ['MEMBER'], permissions });
    if (path === '/business-types/active') return envelope({ items: TYPES });
    if (call.method === 'GET') {
      const brand = /^\/clients\/[^/]+\/brands\/([^/]+)$/.exec(path);
      if (brand) return envelope(brandDetail(data, brand[1]));
      if (path === `/clients/${data.client.id}`) return envelope(data);
      return envelope({ items: [], pagination: { page: 1, limit: 1, total: 0, total_pages: 1 } });
    }
    return write?.(call) ?? envelope({ message: 'ok', business_id: 'biz-new', brand_id: 'brd-new', contact_id: 'ct-new' });
  });
}

const writes = (calls: RecordedCall[]) =>
  calls.filter((call) => call.method !== 'GET').map((call) => ({ method: call.method, path: new URL(call.url).pathname, body: call.body }));

function Where() {
  return <output data-testid="where">{useLocation().pathname}</output>;
}

function renderAt(route: string) {
  return renderApp(
    <>
      <Routes>
        <Route path="/clients/:clientId" element={<ClientDetailPage />} />
        <Route path="/clients/:clientId/businesses/:businessId" element={<BusinessPage />} />
        <Route path="/clients/:clientId/brands/:brandId" element={<BrandPage />} />
      </Routes>
      <Where />
    </>,
    { path: '/*', route },
  );
}

/** Waits for the page and for GET /authorization/me, which decides the buttons. */
async function ready(heading: string, settledBy?: string) {
  await screen.findByRole('heading', { name: heading, level: 1 });
  if (settledBy) await screen.findByRole('button', { name: settledBy });
  else await new Promise((resolve) => setTimeout(resolve, 50));
}

const dialog = async () => within(await screen.findByRole('dialog'));
const submit = (scope: ReturnType<typeof within>, name: string) =>
  fireEvent.click(scope.getAllByRole('button', { name }).at(-1)!);

beforeEach(() => setDisplayLocale('id-ID'));
afterEach(() => vi.unstubAllGlobals());

describe('permissions', () => {
  it('shows no manage action without clients.manage or clients.lifecycle.manage', async () => {
    serve({ permissions: ['clients.read'] });
    renderAt('/clients/cln-2/businesses/biz-barber');
    await ready('NOVABARBER');
    for (const name of ['Ubah data bisnis', 'Tambah brand', 'Tambah kontak', 'Ubah', 'Arsipkan'])
      expect(screen.queryByRole('button', { name })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Aksi untuk/ })).not.toBeInTheDocument();
  });

  it('shows edit and add with clients.manage only, without archive', async () => {
    serve({ permissions: ['clients.read', 'clients.manage'] });
    renderAt('/clients/cln-2/businesses/biz-barber');
    await ready('NOVABARBER', 'Ubah data bisnis');
    expect(screen.getByRole('button', { name: 'Ubah' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Arsipkan' })).not.toBeInTheDocument();
  });

  it.each([
    ['/clients/cln-2', 'Nova Beauty Salon', ['Tambah bisnis']],
    ['/clients/cln-2/businesses/biz-barber', 'NOVABARBER', ['Ubah data bisnis', 'Tambah brand', 'Tambah kontak', 'Ubah', 'Arsipkan']],
    ['/clients/cln-2/brands/brd-barber', 'Nova Barber', ['Ubah brand']],
  ])('shows no manage action for an ARCHIVED client on %s', async (route, heading, buttons) => {
    serve({ status: 'ARCHIVED' });
    renderAt(route);
    await ready(heading);
    await waitFor(() => expect(screen.queryByRole('button', { name: buttons[0] })).not.toBeInTheDocument());
    for (const name of buttons) expect(screen.queryByRole('button', { name })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Aksi lain|Aksi untuk/ })).not.toBeInTheDocument();
  });

  it('shows CLIENT_ARCHIVED from the server as the dialog alert', async () => {
    serve({ write: () => failure(409, 'CLIENT_ARCHIVED') });
    renderAt('/clients/cln-2/businesses/biz-barber');
    await ready('NOVABARBER', 'Ubah data bisnis');
    fireEvent.click(screen.getByRole('button', { name: 'Ubah data bisnis' }));
    const form = await dialog();
    fireEvent.change(form.getByLabelText(/^Catatan/), { target: { value: 'Baru' } });
    submit(form, 'Simpan');
    expect(await form.findByText('Klien sudah diarsipkan')).toBeInTheDocument();
    expect(form.getByText('Muat ulang halaman. Klien yang diarsipkan tidak bisa diubah.')).toBeInTheDocument();
  });
});

describe('businesses', () => {
  it('adds a business, shows an alias conflict under the alias, then opens the new business', async () => {
    let conflict = true;
    const { calls } = serve({
      write: () => {
        if (conflict) {
          conflict = false;
          return failure(409, 'BUSINESS_ALIAS_CONFLICT');
        }
        return envelope({ message: 'ok', business_id: 'biz-new' }, 201);
      },
    });
    renderAt('/clients/cln-2');
    await ready('Nova Beauty Salon', 'Tambah bisnis');
    fireEvent.click(screen.getByRole('button', { name: 'Tambah bisnis' }));
    const form = await dialog();
    expect(form.getByText('Bisnis baru untuk Nova Beauty Salon.')).toBeInTheDocument();
    await waitFor(() => expect(form.getByLabelText('Alias bisnis')).toHaveFocus());
    fireEvent.change(form.getByLabelText('Alias bisnis'), { target: { value: 'nova-spa' } });
    expect(form.getByLabelText('Alias bisnis')).toHaveValue('NOVA-SPA');
    submit(form, 'Tambah bisnis');
    expect(await form.findByText('Alias ini sudah dipakai klien lain. Pilih alias lain.')).toBeInTheDocument();
    expect(form.getByLabelText('Alias bisnis')).toHaveAttribute('aria-invalid', 'true');

    fireEvent.change(form.getByLabelText('Alias bisnis'), { target: { value: 'NOVA-SPA2' } });
    submit(form, 'Tambah bisnis');
    await waitFor(() => expect(screen.getByTestId('where')).toHaveTextContent('/clients/cln-2/businesses/biz-new'));
    expect(writes(calls).at(-1)).toEqual({ method: 'POST', path: '/clients/cln-2/businesses', body: { alias: 'NOVA-SPA2' } });
    expect(await screen.findByText('Bisnis NOVA-SPA2 ditambahkan.')).toBeInTheDocument();
  });

  it('edits only the changed fields and sends a cleared field as ""', async () => {
    const { calls } = serve();
    renderAt('/clients/cln-2/businesses/biz-barber');
    await ready('NOVABARBER', 'Ubah data bisnis');
    fireEvent.click(screen.getByRole('button', { name: 'Ubah data bisnis' }));
    const form = await dialog();
    const save = form.getByRole('button', { name: 'Simpan' });
    expect(save).toBeDisabled();
    fireEvent.change(form.getByLabelText(/^Alamat/), { target: { value: '' } });
    fireEvent.change(form.getByLabelText(/^Email/), { target: { value: 'barber@nova-salon.invalid' } });
    submit(form, 'Simpan');
    await waitFor(() => expect(writes(calls)).toHaveLength(1));
    expect(writes(calls)[0]).toEqual({
      method: 'PATCH',
      path: '/clients/cln-2/businesses/biz-barber',
      body: { address: '', email: 'barber@nova-salon.invalid' },
    });
    expect(await screen.findByText('Perubahan disimpan.')).toBeInTheDocument();
  });

  it('offers delete only for an empty business that is not the only one', async () => {
    const nova = novaDetail();
    const emptyBusiness = business({ id: 'biz-empty', code: 'DBIZ-1', alias: 'EMPTY', legal_entity: null, brands: [], contacts: [] });
    serve({ source: { ...nova, businesses: [...nova.businesses, emptyBusiness] } });
    renderAt('/clients/cln-2/businesses/biz-barber');
    await ready('NOVABARBER', 'Ubah data bisnis');
    expect(screen.queryByRole('button', { name: 'Hapus bisnis' })).not.toBeInTheDocument();
  });

  it('hides delete for the only business of a client', async () => {
    const only = business({ legal_entity: null, brands: [], contacts: [] });
    serve({ source: detail({}, [only]) });
    renderAt('/clients/cln-1/businesses/biz-1');
    await ready('POSEIDON', 'Ubah data bisnis');
    expect(screen.queryByRole('button', { name: 'Hapus bisnis' })).not.toBeInTheDocument();
  });

  it('deletes an empty business and goes back to the client, or shows BUSINESS_NOT_EMPTY', async () => {
    const nova = novaDetail();
    const emptyBusiness = business({ id: 'biz-empty', code: 'DBIZ-1', alias: 'EMPTY', legal_entity: null, brands: [], contacts: [] });
    let refuse = true;
    const { calls } = serve({
      source: { ...nova, businesses: [...nova.businesses, emptyBusiness] },
      write: () => {
        if (refuse) {
          refuse = false;
          return failure(409, 'BUSINESS_NOT_EMPTY');
        }
        return envelope({ message: 'ok', business_id: 'biz-empty' });
      },
    });
    renderAt('/clients/cln-2/businesses/biz-empty');
    await ready('EMPTY', 'Hapus bisnis');
    fireEvent.click(screen.getByRole('button', { name: 'Hapus bisnis' }));
    const confirm = within(await screen.findByRole('alertdialog'));
    expect(confirm.getByText('Hapus bisnis EMPTY?')).toBeInTheDocument();
    submit(confirm, 'Hapus bisnis');
    expect(await confirm.findByText('Bisnis tidak bisa dihapus')).toBeInTheDocument();
    submit(confirm, 'Hapus bisnis');
    await waitFor(() => expect(screen.getByTestId('where')).toHaveTextContent(/^\/clients\/cln-2$/));
    expect(writes(calls).at(-1)).toMatchObject({ method: 'DELETE', path: '/clients/cln-2/businesses/biz-empty' });
  });
});

describe('legal entity', () => {
  it('registers one with the selected time zone', async () => {
    const { calls } = serve();
    renderAt('/clients/cln-2/businesses/biz-nova');
    await ready('NOVA', 'Daftarkan');
    fireEvent.click(screen.getByRole('button', { name: 'Daftarkan' }));
    const form = await dialog();
    expect(form.getByText('Untuk bisnis NOVA. Setiap bisnis hanya punya satu badan hukum.')).toBeInTheDocument();
    submit(form, 'Daftarkan');
    expect(await form.findByText('Wajib diisi.')).toBeInTheDocument();
    fireEvent.change(form.getByLabelText('Nama badan hukum'), { target: { value: 'PT Nova Salon' } });
    fireEvent.click(form.getByRole('button', { name: /Zona waktu/ }));
    fireEvent.click(await screen.findByRole('option', { name: 'Asia/Makassar' }));
    submit(form, 'Daftarkan');
    await waitFor(() => expect(writes(calls)).toHaveLength(1));
    expect(writes(calls)[0]).toEqual({
      method: 'POST',
      path: '/clients/cln-2/businesses/biz-nova/legal-entity',
      body: { legal_name: 'PT Nova Salon', timezone: 'Asia/Makassar' },
    });
  });

  it('shows LEGAL_ENTITY_IN_USE as the reload alert', async () => {
    serve({ write: () => failure(409, 'LEGAL_ENTITY_IN_USE') });
    renderAt('/clients/cln-2/businesses/biz-nova');
    await ready('NOVA', 'Daftarkan');
    fireEvent.click(screen.getByRole('button', { name: 'Daftarkan' }));
    const form = await dialog();
    fireEvent.change(form.getByLabelText('Nama badan hukum'), { target: { value: 'PT Nova Salon' } });
    submit(form, 'Daftarkan');
    expect(await form.findByText('Bisnis ini sudah punya badan hukum')).toBeInTheDocument();
  });

  it('archives with a required reason, then hides Edit and shows the note when archived', async () => {
    const { calls } = serve();
    renderAt('/clients/cln-2/businesses/biz-barber');
    await ready('NOVABARBER', 'Arsipkan');
    fireEvent.click(screen.getByRole('button', { name: 'Arsipkan' }));
    const form = await dialog();
    expect(form.getByText(/Tagihan berikutnya diterbitkan atas nama NOVABARBER/)).toBeInTheDocument();
    const confirm = form.getAllByRole('button', { name: 'Arsipkan' }).at(-1)!;
    expect(confirm.className).toContain('app-action-danger');
    fireEvent.click(confirm);
    expect(await form.findByText('Tulis alasannya.')).toBeInTheDocument();
    fireEvent.change(form.getByLabelText('Alasan'), { target: { value: 'CV sudah ditutup.' } });
    expect(form.getByText('17/500')).toBeInTheDocument();
    fireEvent.click(confirm);
    await waitFor(() => expect(writes(calls)).toHaveLength(1));
    expect(writes(calls)[0]).toEqual({
      method: 'PATCH',
      path: '/clients/cln-2/businesses/biz-barber/legal-entity/status',
      body: { target_status: 'ARCHIVED', reason: 'CV sudah ditutup.' },
    });
  });

  it('reactivates an archived one, with no Edit, and maps LEGAL_ENTITY_INVALID_TRANSITION', async () => {
    const nova = novaDetail();
    const archived = nova.businesses.map((item) =>
      item.legal_entity ? { ...item, legal_entity: { ...item.legal_entity, status: 'ARCHIVED' as const } } : item,
    );
    serve({ source: { ...nova, businesses: archived }, write: () => failure(409, 'LEGAL_ENTITY_INVALID_TRANSITION') });
    renderAt('/clients/cln-2/businesses/biz-barber');
    await ready('NOVABARBER', 'Aktifkan lagi');
    expect(screen.queryByRole('button', { name: 'Ubah' })).not.toBeInTheDocument();
    expect(
      screen.getByText('Tagihan berikutnya atas nama alias bisnis. Selama diarsipkan, data badan hukum ini tidak bisa diubah.'),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Aktifkan lagi' }));
    const form = await dialog();
    fireEvent.change(form.getByLabelText('Alasan'), { target: { value: 'CV dibuka lagi.' } });
    const confirm = form.getAllByRole('button', { name: 'Aktifkan lagi' }).at(-1)!;
    expect(confirm.className).toContain('app-action-primary');
    fireEvent.click(confirm);
    expect(await form.findByText('Status sudah berubah sejak halaman dibuka')).toBeInTheDocument();
  });
});

describe('refusals of data changed elsewhere', () => {
  it('shows LEGAL_ENTITY_ARCHIVED in the edit legal entity dialog', async () => {
    serve({ write: () => failure(409, 'LEGAL_ENTITY_ARCHIVED') });
    renderAt('/clients/cln-2/businesses/biz-barber');
    await ready('NOVABARBER', 'Ubah');
    fireEvent.click(screen.getByRole('button', { name: 'Ubah' }));
    const form = await dialog();
    fireEvent.change(form.getByLabelText('Nama badan hukum'), { target: { value: 'CV Nova Barber' } });
    submit(form, 'Simpan');
    expect(await form.findByText('Badan hukum sudah diarsipkan')).toBeInTheDocument();
    expect(
      form.getByText('Muat ulang halaman. Untuk mengubah datanya, aktifkan lagi badan hukum ini dulu.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('shows CLIENT_LAST_BUSINESS in the delete business dialog', async () => {
    const nova = novaDetail();
    const emptyBusiness = business({ id: 'biz-empty', code: 'DBIZ-1', alias: 'EMPTY', legal_entity: null, brands: [], contacts: [] });
    serve({ source: { ...nova, businesses: [...nova.businesses, emptyBusiness] }, write: () => failure(409, 'CLIENT_LAST_BUSINESS') });
    renderAt('/clients/cln-2/businesses/biz-empty');
    await ready('EMPTY', 'Hapus bisnis');
    fireEvent.click(screen.getByRole('button', { name: 'Hapus bisnis' }));
    const confirm = within(await screen.findByRole('alertdialog'));
    submit(confirm, 'Hapus bisnis');
    expect(await confirm.findByText('Bisnis tidak bisa dihapus')).toBeInTheDocument();
    expect(confirm.getByText('Ini satu-satunya bisnis klien ini. Setiap klien perlu minimal satu bisnis.')).toBeInTheDocument();
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
  });
});

describe('brands', () => {
  async function openAddBrand() {
    renderAt('/clients/cln-2/businesses/biz-nova');
    await ready('NOVA', 'Tambah brand');
    fireEvent.click(screen.getByRole('button', { name: 'Tambah brand' }));
    return dialog();
  }

  async function chooseType(form: ReturnType<typeof within>, name: string) {
    fireEvent.click(form.getByRole('button', { name: /Jenis usaha/ }));
    fireEvent.click(await screen.findByRole('option', { name }));
  }

  it('adds a brand with a master type, colours checked as #RRGGBB', async () => {
    const { calls } = serve();
    const form = await openAddBrand();
    fireEvent.change(form.getByLabelText('Nama brand'), { target: { value: 'Nova Spa' } });
    await chooseType(form, 'Salon & Beauty');
    fireEvent.change(form.getByLabelText(/Warna utama/), { target: { value: '#12345' } });
    submit(form, 'Tambah brand');
    expect(await form.findByText('Tulis warna dalam format #RRGGBB, contoh #0E5FA8.')).toBeInTheDocument();
    fireEvent.change(form.getByLabelText(/Warna utama/), { target: { value: '#0e5fa8' } });
    expect(form.getByLabelText(/Warna utama/)).toHaveValue('#0E5FA8');
    submit(form, 'Tambah brand');
    await waitFor(() => expect(writes(calls)).toHaveLength(1));
    expect(writes(calls)[0]).toEqual({
      method: 'POST',
      path: '/clients/cln-2/brands',
      body: { name: 'Nova Spa', business_id: 'biz-nova', business_type_id: 'bt-salon', primary_color: '#0E5FA8' },
    });
    expect(await screen.findByText('Brand Nova Spa ditambahkan.')).toBeInTheDocument();
  });

  it('adds a brand with a custom type only, never both', async () => {
    const { calls } = serve();
    const form = await openAddBrand();
    fireEvent.change(form.getByLabelText('Nama brand'), { target: { value: 'Nova Barber 2' } });
    await chooseType(form, 'Salon & Beauty');
    await chooseType(form, 'Lainnya…');
    fireEvent.change(form.getByLabelText('Jenis usaha lainnya'), { target: { value: 'Barbershop' } });
    submit(form, 'Tambah brand');
    await waitFor(() => expect(writes(calls)).toHaveLength(1));
    const body = writes(calls)[0].body as Record<string, unknown>;
    expect(body.custom_business_type).toBe('Barbershop');
    expect(body).not.toHaveProperty('business_type_id');
  });

  it('shows BRAND_NAME_CONFLICT under the name', async () => {
    serve({ write: () => failure(409, 'BRAND_NAME_CONFLICT') });
    const form = await openAddBrand();
    fireEvent.change(form.getByLabelText('Nama brand'), { target: { value: 'Nova Barber' } });
    await chooseType(form, 'Retail');
    submit(form, 'Tambah brand');
    expect(await form.findByText('Klien ini sudah punya brand dengan nama yang sama.')).toBeInTheDocument();
    expect(form.getByLabelText('Nama brand')).toHaveAttribute('aria-invalid', 'true');
  });

  it('edits a brand with only the changed fields', async () => {
    const { calls } = serve();
    renderAt('/clients/cln-2/brands/brd-barber');
    await ready('Nova Barber', 'Ubah brand');
    fireEvent.click(screen.getByRole('button', { name: 'Ubah brand' }));
    const form = await dialog();
    expect(form.getByText('Kode DBRD-261125-0001 tidak bisa diubah. Jenis usaha diganti dari menu ⋯ di halaman brand.')).toBeInTheDocument();
    expect(form.queryByRole('button', { name: /Jenis usaha/ })).not.toBeInTheDocument();
    fireEvent.change(form.getByLabelText(/Deskripsi/), { target: { value: 'Barbershop pria di Kemang.' } });
    fireEvent.change(form.getByLabelText(/Warna utama/), { target: { value: '' } });
    submit(form, 'Simpan');
    await waitFor(() => expect(writes(calls)).toHaveLength(1));
    expect(writes(calls)[0]).toEqual({
      method: 'PATCH',
      path: '/clients/cln-2/brands/brd-barber',
      body: { description: 'Barbershop pria di Kemang.', primary_color: '' },
    });
  });

  async function openBrandMenu(item: string) {
    renderAt('/clients/cln-2/brands/brd-barber');
    await ready('Nova Barber', 'Ubah brand');
    fireEvent.click(screen.getByRole('button', { name: 'Aksi lain untuk brand ini' }));
    fireEvent.click(within(await screen.findByRole('menu')).getByRole('menuitem', { name: item }));
    return dialog();
  }

  /** Nova with Rudi narrowed to Nova Barber (the fixture), or with every contact for all brands. */
  const withoutNarrowed = (): ClientDetail => {
    const nova = novaDetail();
    return {
      ...nova,
      businesses: nova.businesses.map((item) => ({ ...item, contacts: item.contacts.map((one) => ({ ...one, brand_id: null })) })),
    };
  };

  async function chooseBusiness(form: ReturnType<typeof within>, alias: string) {
    fireEvent.click(form.getByRole('button', { name: /^Bisnis/ }));
    fireEvent.click(await screen.findByRole('option', { name: alias }));
  }

  it('moves a brand with only the business when only the business changed', async () => {
    const { calls } = serve({ source: withoutNarrowed() });
    const form = await openBrandMenu('Ganti bisnis atau jenis usaha');
    expect(form.getByText('Tagihan berikutnya untuk brand ini ikut bisnis yang dipilih.')).toBeInTheDocument();
    expect(form.getByRole('button', { name: 'Simpan' })).toBeDisabled();
    await chooseBusiness(form, 'NOVA');
    submit(form, 'Simpan');
    await waitFor(() => expect(writes(calls)).toHaveLength(1));
    expect(writes(calls)[0]).toEqual({
      method: 'PATCH',
      path: '/clients/cln-2/brands/brd-barber/placement',
      body: { business_id: 'biz-nova' },
    });
    expect(await screen.findByText('Brand sekarang di bisnis NOVA.')).toBeInTheDocument();
  });

  it('blocks a move while contacts are narrowed to the brand, naming them, until the business is set back', async () => {
    const { calls } = serve();
    const form = await openBrandMenu('Ganti bisnis atau jenis usaha');
    await chooseBusiness(form, 'NOVA');
    expect(form.getByText(/Kontak di bawah hanya mengurus brand ini di bisnis NOVABARBER\./)).toBeInTheDocument();
    expect(within(form.getByRole('list')).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Rudi Hartono']);
    expect(form.queryByText('Tagihan berikutnya untuk brand ini ikut bisnis yang dipilih.')).not.toBeInTheDocument();
    expect(form.getByRole('button', { name: 'Simpan' })).toBeDisabled();

    await chooseBusiness(form, 'NOVABARBER');
    expect(form.queryByText('Brand ini masih punya kontak khusus')).not.toBeInTheDocument();
    expect(form.getByText('Tagihan berikutnya untuk brand ini ikut bisnis yang dipilih.')).toBeInTheDocument();
    expect(writes(calls)).toHaveLength(0);
  });

  it('still changes only the business type of a brand with narrowed contacts', async () => {
    const { calls } = serve();
    const form = await openBrandMenu('Ganti bisnis atau jenis usaha');
    fireEvent.click(form.getByRole('button', { name: /Jenis usaha/ }));
    fireEvent.click(await screen.findByRole('option', { name: 'Retail' }));
    expect(form.queryByText('Brand ini masih punya kontak khusus')).not.toBeInTheDocument();
    expect(form.getByRole('button', { name: 'Simpan' })).toBeEnabled();
    submit(form, 'Simpan');
    await waitFor(() => expect(writes(calls)).toHaveLength(1));
    expect(writes(calls)[0].path).toBe('/clients/cln-2/brands/brd-barber/placement');
    expect(writes(calls)[0].body).toMatchObject({ business_type_id: 'bt-retail' });
    expect(writes(calls)[0].body).not.toHaveProperty('business_id');
  });

  it('shows BRAND_CONTACTS_NARROWED with the names from the details, keeps the dialog, and reloads the client', async () => {
    const { calls } = serve({
      source: withoutNarrowed(),
      write: () =>
        failure(409, 'BRAND_CONTACTS_NARROWED', [
          { reason: 'contact_narrowed', message: 'x', contact_id: 'ct-9', name: 'Rina Kusuma' },
          { reason: 'contact_narrowed', message: 'x', contact_id: 'ct-8', name: 'Budi Santoso' },
        ]),
    });
    const form = await openBrandMenu('Ganti bisnis atau jenis usaha');
    await chooseBusiness(form, 'NOVA');
    const reads = () => calls.filter((call) => call.method === 'GET' && new URL(call.url).pathname === '/clients/cln-2').length;
    const before = reads();
    submit(form, 'Simpan');
    expect(await form.findByText('Brand ini masih punya kontak khusus')).toBeInTheDocument();
    expect(form.getByText(/Kontak di bawah hanya mengurus brand ini di bisnis NOVABARBER\./)).toBeInTheDocument();
    expect(within(form.getByRole('list')).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Rina Kusuma',
      'Budi Santoso',
    ]);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await waitFor(() => expect(reads()).toBeGreaterThan(before));
  });

  it('archives the last brand of a business with a reason', async () => {
    const { calls } = serve();
    const form = await openBrandMenu('Arsipkan brand');
    fireEvent.change(form.getByLabelText('Alasan'), { target: { value: 'Barbershop tutup.' } });
    submit(form, 'Arsipkan');
    await waitFor(() => expect(writes(calls)).toHaveLength(1));
    expect(writes(calls)[0]).toEqual({
      method: 'PATCH',
      path: '/clients/cln-2/brands/brd-barber/status',
      body: { target_status: 'ARCHIVED', reason: 'Barbershop tutup.' },
    });
  });

  it('shows BRAND_INVALID_TRANSITION as the reload alert', async () => {
    serve({ write: () => failure(409, 'BRAND_INVALID_TRANSITION') });
    const form = await openBrandMenu('Arsipkan brand');
    fireEvent.change(form.getByLabelText('Alasan'), { target: { value: 'Tutup.' } });
    submit(form, 'Arsipkan');
    expect(await form.findByText('Status sudah berubah sejak halaman dibuka')).toBeInTheDocument();
  });

  it('shows the archived banner, keeps Ubah brand, and offers reactivation', async () => {
    const nova = novaDetail();
    const archived = nova.businesses.map((item) => ({
      ...item,
      brands: item.brands.map((brand) => ({ ...brand, status: 'ARCHIVED' as const })),
    }));
    serve({ source: { ...nova, businesses: archived } });
    renderAt('/clients/cln-2/brands/brd-barber');
    await ready('Nova Barber', 'Ubah brand');
    expect(screen.getByText('Brand diarsipkan')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Aksi lain untuk brand ini' }));
    expect(within(await screen.findByRole('menu')).getByRole('menuitem', { name: 'Aktifkan lagi brand' })).toBeInTheDocument();
  });

  it('has no add-contact button on the brand page, only the link to the business page', async () => {
    serve();
    renderAt('/clients/cln-2/brands/brd-barber');
    await ready('Nova Barber', 'Ubah brand');
    expect(screen.queryByRole('button', { name: 'Tambah kontak' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Kelola di halaman bisnis' })).toHaveAttribute(
      'href',
      '/clients/cln-2/businesses/biz-barber',
    );
  });
});

describe('contacts', () => {
  async function openAddContact(route = '/clients/cln-1/businesses/biz-1', heading = 'POSEIDON') {
    renderAt(route);
    await ready(heading, 'Tambah kontak');
    fireEvent.click(screen.getByRole('button', { name: 'Tambah kontak' }));
    return dialog();
  }

  it('locks the primary card for the first contact and sends is_primary: true', async () => {
    const { calls } = serve({ source: detail() });
    const form = await openAddContact();
    const group = within(form.getByRole('group', { name: 'Peran kontak' }));
    const primary = group.getByRole('checkbox', { name: /Kontak utama/ });
    expect(primary).toBeChecked();
    expect(primary).toBeDisabled();
    expect(group.getByText('Kontak pertama otomatis jadi kontak utama.')).toBeInTheDocument();
    fireEvent.change(form.getByLabelText('Nama'), { target: { value: 'Budi' } });
    submit(form, 'Tambah kontak');
    await waitFor(() => expect(writes(calls)).toHaveLength(1));
    expect(writes(calls)[0]).toEqual({
      method: 'POST',
      path: '/clients/cln-1/businesses/biz-1/contacts',
      body: { name: 'Budi', brand_id: null, is_primary: true, is_billing: false, is_technical: false, is_pic: false },
    });
  });

  it('toggles a role card from the keyboard and labels the group', async () => {
    serve({ source: detail() });
    const form = await openAddContact();
    const group = form.getByRole('group', { name: 'Peran kontak' });
    expect(group).toHaveAccessibleDescription('Boleh pilih lebih dari satu, atau tidak sama sekali.');
    const technical = within(group).getByRole('checkbox', { name: /Kontak teknis/ });
    technical.focus();
    expect(technical).toHaveFocus();
    // Space on a native checkbox fires click; jsdom models it as a click.
    fireEvent.click(technical);
    expect(technical).toBeChecked();
    expect(technical.closest('label')).toHaveClass('clients-role-on');
  });

  it('requires an email for an invoice recipient, in the browser and from CORE', async () => {
    let calls = 0;
    serve({ source: detail(), write: () => (calls++ ? undefined : failure(409, 'CLIENT_CONTACT_EMAIL_REQUIRED')) });
    const form = await openAddContact();
    fireEvent.change(form.getByLabelText('Nama'), { target: { value: 'Keuangan' } });
    fireEvent.click(within(form.getByRole('group', { name: 'Peran kontak' })).getByRole('checkbox', { name: /Penerima tagihan/ }));
    expect(form.getByText('Wajib, karena kontak ini penerima tagihan.')).toBeInTheDocument();
    expect(form.getByLabelText('Email').closest('[data-ds-component="input"]')?.textContent).not.toContain('opsional');
    submit(form, 'Tambah kontak');
    expect(await form.findByText('Penerima tagihan butuh email.')).toBeInTheDocument();
    expect(calls).toBe(0);

    // CORE refuses with the same message under Email.
    fireEvent.change(form.getByLabelText('Email'), { target: { value: 'keuangan@poseidon-filter.invalid' } });
    submit(form, 'Tambah kontak');
    expect(await form.findByText('Penerima tagihan butuh email.')).toBeInTheDocument();
    expect(form.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
  });

  it('narrows a contact to a brand and maps a brand of another business to the brand field', async () => {
    const { calls } = serve({
      write: () => failure(400, 'VALIDATION_ERROR', [{ field: 'brand_id', reason: 'contact_brand_business_mismatch', message: 'x' }]),
    });
    const form = await openAddContact('/clients/cln-2/businesses/biz-barber', 'NOVABARBER');
    const primary = within(form.getByRole('group', { name: 'Peran kontak' })).getByRole('checkbox', { name: /Kontak utama/ });
    expect(primary).not.toBeDisabled();
    fireEvent.change(form.getByLabelText('Nama'), { target: { value: 'Sinta' } });
    fireEvent.click(form.getByRole('button', { name: /Brand yang diurus/ }));
    fireEvent.click(await screen.findByRole('option', { name: 'Nova Barber' }));
    submit(form, 'Tambah kontak');
    expect(await form.findByText('Brand ini ada di bisnis lain. Pilih brand dari bisnis ini.')).toBeInTheDocument();
    expect((writes(calls)[0].body as { brand_id: string }).brand_id).toBe('brd-barber');
  });

  it('shows CLIENT_CONTACT_BRAND_MISMATCH as the dialog alert, without a field error', async () => {
    serve({ write: () => failure(400, 'CLIENT_CONTACT_BRAND_MISMATCH', [{ field: 'brand_id', reason: 'x', message: 'x' }]) });
    const form = await openAddContact('/clients/cln-2/businesses/biz-barber', 'NOVABARBER');
    fireEvent.change(form.getByLabelText('Nama'), { target: { value: 'Sinta' } });
    submit(form, 'Tambah kontak');
    expect(await form.findByText('Brand sudah pindah bisnis')).toBeInTheDocument();
    expect(
      form.getByText('Brand yang dipilih sekarang ada di bisnis lain. Muat ulang halaman, lalu pilih lagi Brand yang diurus.'),
    ).toBeInTheDocument();
    expect(form.queryByText('Brand ini ada di bisnis lain. Pilih brand dari bisnis ini.')).not.toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  async function openEditContact(source: ClientDetail, write?: Serve['write']) {
    const fetch = serve({ source, write });
    renderAt('/clients/cln-2/businesses/biz-nova');
    await ready('NOVA', 'Aksi untuk Admin Nova');
    fireEvent.click(screen.getByRole('button', { name: 'Aksi untuk Admin Nova' }));
    fireEvent.click(within(await screen.findByRole('menu')).getByRole('menuitem', { name: 'Ubah kontak' }));
    return { form: await dialog(), calls: fetch.calls };
  }

  it('locks the current primary in edit', async () => {
    const { form } = await openEditContact(novaDetail());
    const primary = within(form.getByRole('group', { name: 'Peran kontak' })).getByRole('checkbox', { name: /Kontak utama/ });
    expect(primary).toBeChecked();
    expect(primary).toBeDisabled();
    expect(form.getByText('Sudah utama. Untuk memindahkan, jadikan kontak lain utama.')).toBeInTheDocument();
  });

  it('saves details before roles when billing stays on', async () => {
    const { form, calls } = await openEditContact(novaDetail());
    fireEvent.change(form.getByLabelText('Email'), { target: { value: 'kasir@nova-salon.invalid' } });
    fireEvent.click(within(form.getByRole('group', { name: 'Peran kontak' })).getByRole('checkbox', { name: /Kontak teknis/ }));
    submit(form, 'Simpan');
    await waitFor(() => expect(writes(calls)).toHaveLength(2));
    expect(writes(calls).map((call) => call.path)).toEqual([
      '/clients/cln-2/businesses/biz-nova/contacts/ct-1',
      '/clients/cln-2/businesses/biz-nova/contacts/ct-1/flags',
    ]);
    expect(writes(calls)[0].body).toEqual({ email: 'kasir@nova-salon.invalid' });
    expect(writes(calls)[1].body).toEqual({ is_technical: true });
    expect(await screen.findByText('Perubahan disimpan.')).toBeInTheDocument();
  });

  it('saves roles before details when billing is switched off', async () => {
    const { form, calls } = await openEditContact(novaDetail());
    fireEvent.click(within(form.getByRole('group', { name: 'Peran kontak' })).getByRole('checkbox', { name: /Penerima tagihan/ }));
    fireEvent.change(form.getByLabelText(/^Email/), { target: { value: '' } });
    submit(form, 'Simpan');
    await waitFor(() => expect(writes(calls)).toHaveLength(2));
    expect(writes(calls).map((call) => call.path.endsWith('/flags'))).toEqual([true, false]);
    expect(writes(calls)[0].body).toEqual({ is_billing: false });
    expect(writes(calls)[1].body).toEqual({ email: '' });
  });

  it('shows the second call failure in the dialog and reloads, keeping the first saved', async () => {
    const { form, calls } = await openEditContact(novaDetail(), (call) =>
      call.url.endsWith('/flags') ? failure(409, 'CLIENT_CONTACT_EMAIL_REQUIRED') : undefined,
    );
    const gets = () => calls.filter((call) => call.method === 'GET' && call.url.endsWith('/clients/cln-2')).length;
    const before = gets();
    fireEvent.change(form.getByLabelText('Nama'), { target: { value: 'Admin Nova 2' } });
    fireEvent.click(within(form.getByRole('group', { name: 'Peran kontak' })).getByRole('checkbox', { name: /PIC layanan/ }));
    submit(form, 'Simpan');
    expect(await form.findByText('Sebagian perubahan sudah tersimpan')).toBeInTheDocument();
    expect(writes(calls)).toHaveLength(2);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await waitFor(() => expect(gets()).toBeGreaterThan(before));
  });

  it('deletes a contact, and shows CLIENT_PRIMARY_CONTACT_PROTECTED with the design text', async () => {
    const nova = novaDetail();
    const withTwo = nova.businesses.map((item) =>
      item.id === 'biz-nova' ? { ...item, contacts: [...item.contacts, contact({ id: 'ct-2', name: 'Sinta Dewi', is_primary: false })] } : item,
    );
    const { calls } = serve({
      source: { ...nova, businesses: withTwo },
      write: (call) => (call.url.endsWith('/ct-1') ? failure(409, 'CLIENT_PRIMARY_CONTACT_PROTECTED') : undefined),
    });
    renderAt('/clients/cln-2/businesses/biz-nova');
    await ready('NOVA', 'Aksi untuk Admin Nova');
    fireEvent.click(screen.getByRole('button', { name: 'Aksi untuk Admin Nova' }));
    fireEvent.click(within(await screen.findByRole('menu')).getByRole('menuitem', { name: 'Hapus kontak' }));
    let confirm = within(await screen.findByRole('alertdialog'));
    expect(confirm.getByText(/Admin Nova dihapus dari bisnis ini/)).toBeInTheDocument();
    submit(confirm, 'Hapus kontak');
    expect(await confirm.findByText('Kontak utama tidak bisa dihapus')).toBeInTheDocument();
    expect(confirm.getByText(/Jadikan kontak lain sebagai kontak utama dulu/)).toBeInTheDocument();
    fireEvent.click(confirm.getByRole('button', { name: 'Batal' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: 'Aksi untuk Sinta Dewi' }));
    fireEvent.click(within(await screen.findByRole('menu')).getByRole('menuitem', { name: 'Hapus kontak' }));
    confirm = within(await screen.findByRole('alertdialog'));
    submit(confirm, 'Hapus kontak');
    await waitFor(() => expect(writes(calls).at(-1)).toMatchObject({ method: 'DELETE', path: '/clients/cln-2/businesses/biz-nova/contacts/ct-2' }));
    expect(await screen.findByText('Kontak dihapus.')).toBeInTheDocument();
  });
});
