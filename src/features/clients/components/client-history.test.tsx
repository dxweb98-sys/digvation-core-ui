import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setDisplayLocale } from '../../../shared/format/locale';
import { detail } from '../../../test/clients-fixtures';
import { envelope, failure, mockFetch, type RecordedCall } from '../../../test/fetch-mock';
import { renderApp } from '../../../test/render-app';
import { chooseFilter } from '../../../test/table';
import type { LifecycleEvent } from '../clients-api';
import { ClientDetailPage } from '../pages/client-detail-page';

/** Status history on the client page (docs/design/13-history-audit-labels.html, section A; core-v2 D42). */
const DICKY = { id: 'usr-1', fullname: 'Dicky Darmawan' };

function event(fields: Partial<LifecycleEvent>): LifecycleEvent {
  return {
    id: `evt-${Math.random().toString(16).slice(2)}`,
    resource_type: 'client',
    resource_id: 'cln-1',
    resource_label: 'Poseidon Filter',
    previous_status: 'DRAFT',
    next_status: 'ACTIVE',
    reason: 'Kontrak layanan sudah ditandatangani.',
    source: 'user',
    changed_by: DICKY,
    created_at: '2026-11-24T04:30:00Z',
    ...fields,
  };
}

const EVENTS: LifecycleEvent[] = [
  event({ resource_type: 'legal_entity', resource_label: 'PT Poseidon Filter Indonesia', previous_status: 'ACTIVE', next_status: 'ARCHIVED', reason: 'Menunggu akta.' }),
  event({ resource_type: 'brand', resource_label: null, previous_status: null, next_status: 'ACTIVE', reason: 'Brand baru.', changed_by: null, source: 'cli:client-import' }),
  event({}),
];

interface Serve {
  events?: LifecycleEvent[];
  total?: number;
  history?: (url: URL) => Response | undefined;
}

function serve({ events = EVENTS, total, history }: Serve = {}) {
  return mockFetch((call) => {
    const url = new URL(call.url);
    const path = url.pathname;
    if (path === '/authorization/me') return envelope({ roles: ['SUPER_ADMIN'], permissions: ['*'] });
    if (path === '/clients/cln-1/lifecycle-events') {
      const answer = history?.(url);
      if (answer) return answer;
      const type = url.searchParams.get('resource_type');
      const shown = events.filter((item) => !type || item.resource_type === type);
      return envelope({
        items: shown,
        pagination: { page: Number(url.searchParams.get('page')), limit: 20, total: total ?? shown.length, total_pages: 1 },
      });
    }
    if (path === '/clients/cln-1/status' && call.method === 'PATCH')
      return envelope({ message: 'ok', client_id: 'cln-1', status: 'SUSPENDED' });
    if (path === '/clients/cln-1') return envelope(detail());
    return failure(404, 'NOT_FOUND');
  });
}

const historyCalls = (calls: RecordedCall[]) =>
  calls.filter((call) => new URL(call.url).pathname === '/clients/cln-1/lifecycle-events').map((call) => new URL(call.url).searchParams);

const section = async () => within(await screen.findByRole('region', { name: 'Riwayat status' }));

async function openPage() {
  renderApp(<ClientDetailPage />, { path: '/clients/:clientId', route: '/clients/cln-1' });
  await screen.findByRole('heading', { name: 'Poseidon Filter' });
}

beforeEach(() => setDisplayLocale('id-ID'));
afterEach(() => vi.unstubAllGlobals());

describe('client status history', () => {
  it('asks for page 1 of 20 without a type, and shows each row', async () => {
    const { calls } = serve();
    await openPage();
    const history = await section();
    const table = within(await history.findByRole('table'));

    expect(Object.fromEntries(historyCalls(calls)[0])).toEqual({ page: '1', limit: '20' });
    expect(history.getByText('3 perubahan')).toBeInTheDocument();
    expect(table.getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['Waktu', 'Data', 'Perubahan', 'Alasan', 'Oleh']);
    // With a previous status: two badges and one accessible phrase; the arrow is decorative.
    expect(table.getByText('Aktif → Diarsipkan')).toHaveClass('visually-hidden');
    expect(table.getByText('Badan hukum')).toBeInTheDocument();
    // Without a previous status, without a label and without an actor.
    expect(table.getByText('Dibuat → Aktif')).toBeInTheDocument();
    expect(table.getByText('Sistem · cli:client-import')).toBeInTheDocument();
    expect(table.getAllByText('—').length).toBeGreaterThan(0);
    expect(table.getAllByText('Dicky Darmawan')).toHaveLength(2);
    expect(table.getByText('Draf → Aktif')).toBeInTheDocument();
    for (const arrow of table.getAllByText('→')) expect(arrow.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it.each([
    ['Klien', 'client'],
    ['Brand', 'brand'],
    ['Badan hukum', 'legal_entity'],
  ])('filters by %s, back to page 1, and names the type in the meta', async (label, type) => {
    const { calls } = serve({ total: 45 });
    await openPage();
    const history = await section();
    await history.findByRole('table');

    fireEvent.click(await history.findByRole('button', { name: /halaman 2|^2$/i }));
    await waitFor(() => expect(historyCalls(calls).at(-1)!.get('page')).toBe('2'));
    await chooseFilter('Jenis', label);
    await waitFor(() => expect(historyCalls(calls).at(-1)!.get('resource_type')).toBe(type));
    expect(historyCalls(calls).at(-1)!.get('page')).toBe('1');
    expect(await history.findByText(`45 perubahan · Jenis: ${label}`)).toBeInTheDocument();

    await chooseFilter('Jenis', 'Semua jenis');
    await waitFor(() => expect(historyCalls(calls).at(-1)!.has('resource_type')).toBe(false));
  });

  it('shows the empty state without a toolbar when the client has no events', async () => {
    serve({ events: [] });
    await openPage();
    const history = await section();

    expect(await history.findByText('Belum ada perubahan status')).toBeInTheDocument();
    expect(history.getByText('Perubahan status klien, brand, dan badan hukum akan tercatat di sini.')).toBeInTheDocument();
    expect(history.queryByRole('table')).not.toBeInTheDocument();
  });

  it('shows no match for a type, and Hapus filter shows every type again', async () => {
    const { calls } = serve({ events: [EVENTS[2]] });
    await openPage();
    const history = await section();
    await history.findByRole('table');

    await chooseFilter('Jenis', 'Brand');
    expect((await screen.findAllByText('Tidak ada perubahan untuk jenis ini')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Pilih jenis lain, atau tampilkan semua jenis.').length).toBeGreaterThan(0);
    fireEvent.click(screen.getAllByRole('button', { name: 'Hapus filter' })[0]);
    await waitFor(() => expect(historyCalls(calls).at(-1)!.has('resource_type')).toBe(false));
    expect(await history.findByText('1 perubahan')).toBeInTheDocument();
  });

  it('keeps a load failure inside the section; the rest of the page works', async () => {
    serve({ history: () => failure(500, 'INTERNAL_ERROR') });
    await openPage();
    const history = await section();

    expect(await history.findByText('Riwayat belum bisa dimuat')).toBeInTheDocument();
    expect(history.getByText('Muat ulang halaman. Data klien lainnya tetap bisa dipakai.')).toBeInTheDocument();
    expect(history.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Bisnis' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Data klien' })).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Ubah status' })).toBeInTheDocument();
  });

  it('refetches the history after a status change on the client', async () => {
    const { calls } = serve();
    await openPage();
    await (await section()).findByRole('table');
    const before = historyCalls(calls).length;

    fireEvent.click(await screen.findByRole('button', { name: 'Ubah status' }));
    const dialog = within(await screen.findByRole('dialog'));
    fireEvent.click(dialog.getByRole('radio', { name: /^Tangguhkan/ }));
    fireEvent.change(dialog.getByLabelText('Alasan'), { target: { value: 'Uji riwayat.' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Tangguhkan' }));
    await waitFor(() => expect(historyCalls(calls).length).toBeGreaterThan(before));
  });

  it('uses the English texts, with singular and plural counts', async () => {
    setDisplayLocale('en-US');
    serve({ events: [EVENTS[1]] });
    renderApp(<ClientDetailPage />, { path: '/clients/:clientId', route: '/clients/cln-1' });
    const history = within(await screen.findByRole('region', { name: 'Status history' }));

    expect(await history.findByText('1 change')).toBeInTheDocument();
    expect(history.getAllByText('Created → Active').length).toBeGreaterThan(0);
    expect(history.getAllByText('System · cli:client-import').length).toBeGreaterThan(0);
  });
});
