import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { envelope, failure, mockFetch, type RecordedCall } from '../../../test/fetch-mock';
import { renderApp } from '../../../test/render-app';
import { useActiveBusinessTypes } from '../clients-queries';
import { orderBusinessTypes } from '../client-rules';
import { BusinessTypesPage } from './business-types-page';

const type = (code: string, name: string, status: 'ACTIVE' | 'ARCHIVED' = 'ACTIVE') => ({
  id: `bt-${code}`,
  code,
  name,
  status,
  created_at: '2026-11-12T03:00:00Z',
  updated_at: '2026-11-12T03:00:00Z',
});

const TYPES = [
  type('SALON', 'Salon & Beauty'),
  type('COFFEE', 'Coffee Shop', 'ARCHIVED'),
  type('RETAIL', 'Retail'),
  type('FNB', 'F&B'),
  type('AQUA', 'Air Isi Ulang', 'ARCHIVED'),
];

const ALL = ['clients.read', 'clients.manage', 'clients.lifecycle.manage'];

function serve(
  permissions: string[],
  { items = TYPES, write }: { items?: unknown[]; write?: (call: RecordedCall, path: string) => Response } = {},
) {
  return mockFetch((call) => {
    const path = call.url.replace('http://localhost:4002', '').split('?')[0];
    if (call.method === 'GET') {
      if (path === '/authorization/me') return envelope({ roles: ['ADMIN'], permissions });
      if (path === '/business-types') return envelope({ items, pagination: { page: 1, limit: 100, total: items.length, total_pages: 1 } });
      if (path === '/business-types/active') return envelope({ items: [] });
    }
    if (write) return write(call, path);
    return failure(404, 'NOT_FOUND');
  });
}

/** Stands in for the brand dialogs: it reads GET /business-types/active. */
function ActiveProbe() {
  useActiveBusinessTypes(true);
  return null;
}

const table = async () => within(await screen.findByRole('table'));
const names = async () =>
  (await table())
    .getAllByRole('row')
    .slice(1)
    .map((row) => row.querySelector('.business-types-name')?.textContent);

async function openMenu(name: string) {
  fireEvent.click(await (await table()).findByRole('button', { name: `Aksi untuk ${name}` }));
  return within(await screen.findByRole('menu'));
}

afterEach(() => vi.unstubAllGlobals());

describe('business types list', () => {
  it('orders active first and archived after, each by name', () => {
    expect(orderBusinessTypes(TYPES).map((item) => item.code)).toEqual(['FNB', 'RETAIL', 'SALON', 'AQUA', 'COFFEE']);
  });

  it('shows the rows in that order with the count line, from one request without query', async () => {
    const { calls } = serve(ALL);
    renderApp(<BusinessTypesPage />);
    await waitFor(async () => expect(await names()).toEqual(['F&B', 'Retail', 'Salon & Beauty', 'Air Isi Ulang', 'Coffee Shop']));
    expect(screen.getByText('5 jenis usaha · 2 diarsipkan')).toBeInTheDocument();
    expect((await table()).getAllByText('Diarsipkan').length).toBeGreaterThan(0);
    const lists = calls.filter((call) => call.method === 'GET' && call.url.includes('/business-types'));
    expect(lists.map((call) => call.url.replace('http://localhost:4002', ''))).toEqual(['/business-types']);
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
  });

  it('drops the archived part of the count line when nothing is archived', async () => {
    serve(ALL, { items: [type('FNB', 'F&B')] });
    renderApp(<BusinessTypesPage />);
    expect(await screen.findByText('1 jenis usaha')).toBeInTheDocument();
  });

  it('shows the empty state for someone who can add', async () => {
    serve(ALL, { items: [] });
    renderApp(<BusinessTypesPage />);
    expect(await screen.findByText('Belum ada jenis usaha')).toBeInTheDocument();
    expect(screen.getByText(/Tambahkan jenis usaha supaya bisa dipilih/)).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('shows the read-only empty state and no add button without clients.manage', async () => {
    serve(['clients.read'], { items: [] });
    renderApp(<BusinessTypesPage />);
    expect(await screen.findByText('Jenis usaha yang ditambahkan admin akan tampil di sini.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Tambah jenis usaha' })).not.toBeInTheDocument();
  });

  it('offers Coba lagi when the list fails to load', async () => {
    mockFetch((call) =>
      call.url.endsWith('/authorization/me') ? envelope({ roles: [], permissions: ALL }) : failure(500, 'INTERNAL_SERVER_ERROR'),
    );
    renderApp(<BusinessTypesPage />);
    // DDataTable renders its empty message in the table and in the mobile list.
    expect((await screen.findAllByText('Data gagal dimuat')).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: 'Coba lagi' }).length).toBeGreaterThan(0);
  });
});

describe('permission gating', () => {
  it('has no ⋯ column for a reader', async () => {
    serve(['clients.read']);
    renderApp(<BusinessTypesPage />);
    await (await table()).findByText('Retail');
    expect(screen.queryByRole('button', { name: /^Aksi untuk/ })).not.toBeInTheDocument();
  });

  it('offers only Ubah nama with clients.manage', async () => {
    serve(['clients.read', 'clients.manage']);
    renderApp(<BusinessTypesPage />);
    expect(await screen.findByRole('button', { name: 'Tambah jenis usaha' })).toBeInTheDocument();
    const menu = await openMenu('Retail');
    expect(menu.getByRole('menuitem', { name: 'Ubah nama' })).toBeInTheDocument();
    expect(menu.queryByRole('menuitem', { name: 'Arsipkan' })).not.toBeInTheDocument();
  });

  it('offers only Arsipkan or Aktifkan lagi with clients.lifecycle.manage', async () => {
    serve(['clients.read', 'clients.lifecycle.manage']);
    renderApp(<BusinessTypesPage />);
    let menu = await openMenu('Retail');
    expect(menu.getByRole('menuitem', { name: 'Arsipkan' })).toBeInTheDocument();
    expect(menu.queryByRole('menuitem', { name: 'Ubah nama' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Tambah jenis usaha' })).not.toBeInTheDocument();
    fireEvent.keyDown(menu.getByRole('menuitem', { name: 'Arsipkan' }), { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    menu = await openMenu('Coffee Shop');
    expect(menu.getByRole('menuitem', { name: 'Aktifkan lagi' })).toBeInTheDocument();
  });
});

describe('add business type', () => {
  async function openAdd() {
    fireEvent.click(await screen.findByRole('button', { name: 'Tambah jenis usaha' }));
    return within(await screen.findByRole('dialog'));
  }

  it('types the code in uppercase and checks format and required fields in the browser', async () => {
    const { calls } = serve(ALL);
    renderApp(<BusinessTypesPage />);
    const dialog = await openAdd();
    const code = dialog.getByLabelText('Kode');
    fireEvent.change(code, { target: { value: 'b' } });
    expect(code).toHaveValue('B');
    fireEvent.click(dialog.getByRole('button', { name: 'Tambah' }));
    expect(await dialog.findByText(/Kode hanya boleh huruf, angka/)).toBeInTheDocument();
    expect(dialog.getByText('Wajib diisi.')).toBeInTheDocument();
    await waitFor(() => expect(code).toHaveFocus());
    fireEvent.change(code, { target: { value: '_x' } });
    expect(dialog.getByText(/Kode hanya boleh huruf, angka/)).toBeInTheDocument();
    expect(calls.some((call) => call.method === 'POST')).toBe(false);
  });

  it('shows BUSINESS_TYPE_CODE_CONFLICT under Kode', async () => {
    serve(ALL, { write: () => failure(409, 'BUSINESS_TYPE_CODE_CONFLICT') });
    renderApp(<BusinessTypesPage />);
    const dialog = await openAdd();
    fireEvent.change(dialog.getByLabelText('Kode'), { target: { value: 'coffee' } });
    fireEvent.change(dialog.getByLabelText('Nama'), { target: { value: 'Kopi' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Tambah' }));
    expect(await dialog.findByText('Kode ini sudah dipakai jenis usaha lain. Pilih kode lain.')).toBeInTheDocument();
    await waitFor(() => expect(dialog.getByLabelText('Kode')).toHaveFocus());
  });

  it('posts {code, name}, toasts, and refreshes both lists', async () => {
    const { calls } = serve(ALL, { write: () => envelope({ message: 'ok', business_type_id: 'bt-NEW' }, 201) });
    renderApp(
      <>
        <BusinessTypesPage />
        <ActiveProbe />
      </>,
    );
    const dialog = await openAdd();
    await waitFor(() => expect(calls.filter((call) => call.url.endsWith('/business-types/active'))).toHaveLength(1));
    fireEvent.change(dialog.getByLabelText('Kode'), { target: { value: 'laundry' } });
    fireEvent.change(dialog.getByLabelText('Nama'), { target: { value: ' Laundry ' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Tambah' }));
    expect(await screen.findByText('Jenis usaha Laundry ditambahkan.')).toBeInTheDocument();
    expect(calls.find((call) => call.method === 'POST')?.body).toEqual({ code: 'LAUNDRY', name: 'Laundry' });
    await waitFor(() => expect(calls.filter((call) => call.url.endsWith('/business-types/active'))).toHaveLength(2));
    expect(calls.filter((call) => call.method === 'GET' && call.url.endsWith('/business-types')).length).toBe(2);
  });
});

describe('rename business type', () => {
  it('enables Simpan only when the name changed and sends only {name}', async () => {
    const { calls } = serve(ALL, { write: () => envelope({ message: 'ok', business_type_id: 'bt-COFFEE' }) });
    renderApp(
      <>
        <BusinessTypesPage />
        <ActiveProbe />
      </>,
    );
    fireEvent.click((await openMenu('Coffee Shop')).getByRole('menuitem', { name: 'Ubah nama' }));
    const dialog = within(await screen.findByRole('dialog'));
    expect(dialog.getByText('Kode COFFEE tidak bisa diubah.')).toBeInTheDocument();
    expect(dialog.getByText('Berlaku di semua brand')).toBeInTheDocument();
    const save = dialog.getByRole('button', { name: 'Simpan' });
    expect(save).toBeDisabled();
    fireEvent.change(dialog.getByLabelText('Nama'), { target: { value: 'Coffee Shop ' } });
    expect(save).toBeDisabled();
    fireEvent.change(dialog.getByLabelText('Nama'), { target: { value: 'Kedai Kopi' } });
    expect(save).toBeEnabled();
    fireEvent.click(save);
    expect(await screen.findByText('Nama jenis usaha disimpan.')).toBeInTheDocument();
    const patch = calls.find((call) => call.method === 'PATCH');
    expect(patch?.url).toMatch(/\/business-types\/bt-COFFEE$/);
    expect(patch?.body).toEqual({ name: 'Kedai Kopi' });
    await waitFor(() => expect(calls.filter((call) => call.url.endsWith('/business-types/active'))).toHaveLength(2));
  });
});

describe('archive and reactivate', () => {
  async function openStatus(name: string, item: string) {
    fireEvent.click((await openMenu(name)).getByRole('menuitem', { name: item }));
    return within(await screen.findByRole('alertdialog'));
  }

  it('requires a reason, then archives with it', async () => {
    const { calls } = serve(ALL, {
      write: () => envelope({ message: 'ok', business_type_id: 'bt-RETAIL', status: 'ARCHIVED' }),
    });
    renderApp(
      <>
        <BusinessTypesPage />
        <ActiveProbe />
      </>,
    );
    const dialog = await openStatus('Retail', 'Arsipkan');
    expect(dialog.getByText('Arsipkan Retail?')).toBeInTheDocument();
    fireEvent.click(dialog.getByRole('button', { name: 'Arsipkan' }));
    expect(await dialog.findByText('Isi alasannya.')).toBeInTheDocument();
    expect(calls.some((call) => call.method === 'PATCH')).toBe(false);
    fireEvent.change(dialog.getByLabelText('Alasan'), { target: { value: ' digabung ' } });
    // The counter counts what is typed; the request sends it trimmed.
    expect(dialog.getByText((_, element) => element?.tagName === 'SPAN' && element.textContent === '10/500')).toBeInTheDocument();
    fireEvent.click(dialog.getByRole('button', { name: 'Arsipkan' }));
    expect(await screen.findByText('Retail diarsipkan.')).toBeInTheDocument();
    const patch = calls.find((call) => call.method === 'PATCH');
    expect(patch?.url).toMatch(/\/business-types\/bt-RETAIL\/status$/);
    expect(patch?.body).toEqual({ target_status: 'ARCHIVED', reason: 'digabung' });
    await waitFor(() => expect(calls.filter((call) => call.url.endsWith('/business-types/active'))).toHaveLength(2));
  });

  it('reactivates an archived type', async () => {
    const { calls } = serve(ALL, { write: () => envelope({ message: 'ok', business_type_id: 'bt-COFFEE', status: 'ACTIVE' }) });
    renderApp(<BusinessTypesPage />);
    const dialog = await openStatus('Coffee Shop', 'Aktifkan lagi');
    expect(dialog.getByText('Aktifkan lagi Coffee Shop?')).toBeInTheDocument();
    fireEvent.change(dialog.getByLabelText('Alasan'), { target: { value: 'dipakai lagi' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Aktifkan lagi' }));
    expect(await screen.findByText('Coffee Shop aktif lagi.')).toBeInTheDocument();
    expect(calls.find((call) => call.method === 'PATCH')?.body).toEqual({ target_status: 'ACTIVE', reason: 'dipakai lagi' });
  });

  it('shows BUSINESS_TYPE_IN_USE as the danger alert in the dialog', async () => {
    serve(ALL, { write: () => failure(409, 'BUSINESS_TYPE_IN_USE') });
    renderApp(<BusinessTypesPage />);
    const dialog = await openStatus('Salon & Beauty', 'Arsipkan');
    fireEvent.change(dialog.getByLabelText('Alasan'), { target: { value: 'tidak dipakai' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Arsipkan' }));
    expect(await dialog.findByText('Masih dipakai brand')).toBeInTheDocument();
    expect(dialog.getByText(/Ganti dulu jenis usaha brand yang memakainya/)).toBeInTheDocument();
  });

  it('shows BUSINESS_TYPE_INVALID_TRANSITION as the danger alert in the dialog', async () => {
    serve(ALL, { write: () => failure(409, 'BUSINESS_TYPE_INVALID_TRANSITION') });
    renderApp(<BusinessTypesPage />);
    const dialog = await openStatus('Retail', 'Arsipkan');
    fireEvent.change(dialog.getByLabelText('Alasan'), { target: { value: 'x' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Arsipkan' }));
    expect(await dialog.findByText('Status sudah berubah sejak halaman dibuka')).toBeInTheDocument();
    expect(dialog.getByText('Muat ulang halaman, lalu coba lagi.')).toBeInTheDocument();
  });
});
