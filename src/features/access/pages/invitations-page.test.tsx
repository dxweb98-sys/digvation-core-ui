import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { envelope, failure, mockFetch, type RecordedCall } from '../../../test/fetch-mock';
import { renderApp } from '../../../test/render-app';
import { chooseFilter } from '../../../test/table';
import { useInvitationsCopy } from '../../../shared/copy/invitations-copy';
import { validityText } from '../invitation-rules';
import { InvitationsPage } from './invitations-page';

const NOW = Date.parse('2026-11-25T03:00:00Z');
const inviter = { id: 'user-9', fullname: 'Rina Kusuma' };
const base = { invited_by: inviter, accepted_at: null, accepted_user_id: null, revoked_at: null, created_at: '2026-11-24T00:00:00Z' };

const INVITATIONS = [
  { ...base, id: 'inv-1', email: 'yoga@digvation.id', status: 'pending', expires_at: '2026-11-26T02:10:00Z' },
  { ...base, id: 'inv-2', email: 'sari@digvation.id', status: 'accepted', expires_at: '2026-11-16T00:00:00Z', accepted_at: '2026-11-15T02:12:00Z', accepted_user_id: 'user-5' },
  { ...base, id: 'inv-3', email: 'tono@digvation.id', status: 'expired', expires_at: '2026-11-21T08:00:00Z' },
  { ...base, id: 'inv-4', email: 'magang@gmail.com', status: 'revoked', expires_at: '2026-11-11T00:00:00Z', revoked_at: '2026-11-10T07:45:00Z' },
];

function serve(
  options: { permissions?: string[]; roles?: string[]; items?: typeof INVITATIONS; onWrite?: (call: RecordedCall) => Response } = {},
) {
  return mockFetch((call) => {
    const url = new URL(call.url);
    if (url.pathname === '/authorization/me')
      return envelope({ roles: options.roles ?? ['SUPER_ADMIN'], permissions: options.permissions ?? ['*'] });
    if (url.pathname === '/invitations' && call.method === 'GET') {
      const status = url.searchParams.get('status');
      const search = url.searchParams.get('search');
      const items = (options.items ?? INVITATIONS).filter(
        (item) => (!status || item.status === status) && (!search || item.email.includes(search)),
      );
      return envelope({ items, pagination: { page: 1, limit: 20, total: items.length, total_pages: 1 } });
    }
    if (url.pathname === '/users/user-5')
      return envelope({ id: 'user-5', fullname: 'Sari Wulandari', email: 'sari@digvation.id', username: 'sari', is_active: true, roles: [], phone_number: null, email_verified_at: null, created_at: '', updated_at: '' });
    if (url.pathname === '/users/user-5/roles') return envelope({ user_id: 'user-5', roles: [] });
    if (url.pathname === '/roles') return envelope({ items: [{ id: 'r1', slug: 'ADMIN', name: 'Admin', is_active: true, is_system: true, permission_count: 9 }] });
    if (options.onWrite && call.method !== 'GET') return options.onWrite(call);
    return failure(404, 'NOT_FOUND');
  });
}

const table = async () => within(await screen.findByRole('table'));
async function openMenu(email: string) {
  fireEvent.click(await (await table()).findByRole('button', { name: `Aksi untuk ${email}` }));
  return within(await screen.findByRole('menu'));
}
const invitationCalls = (calls: RecordedCall[]) => calls.filter((call) => call.url.includes('/invitations?'));

afterEach(() => vi.unstubAllGlobals());

describe('validity text', () => {
  it('reads each status from CORE instants', () => {
    let copy!: ReturnType<typeof useInvitationsCopy>;
    function Grab() {
      copy = useInvitationsCopy();
      return null;
    }
    renderApp(<Grab />);
    const [pending, accepted, expired, revoked] = INVITATIONS as never[];
    expect(validityText(pending, copy, NOW)[1]).toBe('23 jam lagi');
    expect(validityText({ ...(pending as object), expires_at: '2026-11-25T03:30:00Z' } as never, copy, NOW)[1]).toBe(
      'Kurang dari 1 jam lagi',
    );
    expect(validityText(accepted, copy, NOW)[0]).toMatch(/^Diterima 15 Nov 2026/);
    expect(validityText(expired, copy, NOW)[0]).toMatch(/^Berakhir 21 Nov 2026/);
    expect(validityText(revoked, copy, NOW)[0]).toMatch(/^Dicabut 10 Nov 2026/);
  });
});

describe('invitations list', () => {
  it('sends status and search to CORE and shows the total', async () => {
    const { calls } = serve();
    renderApp(<InvitationsPage />);
    expect(await (await table()).findByText('yoga@digvation.id')).toBeInTheDocument();
    expect(screen.getByText('4 undangan')).toBeInTheDocument();
    expect(screen.queryByText('Anda hanya melihat undangan yang Anda kirim.')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Undang pengguna' })).not.toBeInTheDocument();

    await chooseFilter('Status', 'Menunggu');
    await waitFor(() => expect(invitationCalls(calls).some((call) => call.url.includes('status=pending'))).toBe(true));
    await waitFor(() => expect(screen.getByText('1 undangan · Status: Menunggu')).toBeInTheDocument());

    await chooseFilter('Status', 'Semua');
    await waitFor(() => expect(screen.getByText('4 undangan')).toBeInTheDocument());
    expect(invitationCalls(calls).at(-1)?.url).not.toContain('status=');

    fireEvent.change(screen.getAllByPlaceholderText('Cari email')[0], { target: { value: 'yoga' } });
    await waitFor(() => expect(invitationCalls(calls).some((call) => call.url.includes('search=yoga'))).toBe(true), {
      timeout: 2000,
    });
  });

  it('shows "Diundang oleh" in the mobile card once, under the email', async () => {
    serve({ items: INVITATIONS.slice(0, 1) });
    renderApp(<InvitationsPage />);
    await (await table()).findByText('yoga@digvation.id');
    const card = document.querySelector<HTMLElement>('[data-ds-component="data-table"] > .sm\\:hidden')!;
    expect(within(card).getAllByText('Diundang oleh Rina Kusuma')).toHaveLength(1);
    // The card's DIUNDANG OLEH column is marked for the CSS rule that hides it there.
    const column = within(card).getByText('Rina Kusuma', { selector: '.inv-invited-by' });
    expect(column.closest('div')?.textContent).toBe('Diundang oleh: Rina Kusuma');
  });

  it('shows the own-only line to an operator who is not a Super Admin', async () => {
    serve({ roles: ['ADMIN'], permissions: ['users.invite'] });
    renderApp(<InvitationsPage />);
    expect(await screen.findByText('Anda hanya melihat undangan yang Anda kirim.')).toBeInTheDocument();
  });

  it('shows the empty state without a toolbar', async () => {
    serve({ items: [] });
    renderApp(<InvitationsPage />);
    expect(await screen.findByText('Belum ada undangan')).toBeInTheDocument();
    expect(screen.getByText('Undangan muncul di sini setelah Anda mengundang operator dari halaman Pengguna.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Buka Pengguna' })).toBeInTheDocument();
    expect(screen.queryByPlaceholderText('Cari email')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Undang pengguna' })).not.toBeInTheDocument();
  });

  it('hides "Buka Pengguna" without users.read', async () => {
    serve({ items: [], roles: ['ADMIN'], permissions: ['users.invite'] });
    renderApp(<InvitationsPage />);
    expect(await screen.findByText('Belum ada undangan')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Buka Pengguna' })).not.toBeInTheDocument();
  });

  it('shows no-match with a clear filters action', async () => {
    serve({ items: INVITATIONS.slice(0, 1) });
    renderApp(<InvitationsPage />);
    await (await table()).findByText('yoga@digvation.id');
    await chooseFilter('Status', 'Dicabut');
    expect((await screen.findAllByText('Tidak ada undangan yang cocok'))[0]).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Hapus filter' })[0]);
    expect(await (await table()).findByText('yoga@digvation.id')).toBeInTheDocument();
  });
});

describe('row menu', () => {
  it('offers items per status and per permission', async () => {
    serve();
    renderApp(<InvitationsPage />);
    let menu = await openMenu('yoga@digvation.id');
    expect(menu.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Kirim ulang', 'Cabut undangan']);
    expect(screen.getByRole('menu').querySelectorAll('[role="separator"]')).toHaveLength(1);
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });

    menu = await openMenu('sari@digvation.id');
    expect(menu.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Beri role', 'Lihat di Pengguna']);
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });

    menu = await openMenu('tono@digvation.id');
    expect(menu.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Kirim ulang']);
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });

    menu = await openMenu('magang@gmail.com');
    expect(menu.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Undang lagi']);
  });

  it('hides accepted items the operator may not use', async () => {
    serve({ roles: ['ADMIN'], permissions: ['users.invite'] });
    renderApp(<InvitationsPage />);
    await (await table()).findByText('sari@digvation.id');
    expect((await table()).queryByRole('button', { name: 'Aksi untuk sari@digvation.id' })).not.toBeInTheDocument();
  });

  it('"Beri role" opens the change roles dialog for accepted_user_id', async () => {
    const { calls } = serve();
    renderApp(<InvitationsPage />);
    fireEvent.click((await openMenu('sari@digvation.id')).getByRole('menuitem', { name: 'Beri role' }));
    expect(await screen.findByRole('dialog', { name: /Ubah role/ })).toBeInTheDocument();
    expect(calls.some((call) => call.url.endsWith('/users/user-5'))).toBe(true);
    expect(screen.getByText('Sari Wulandari · sari@digvation.id')).toBeInTheDocument();
  });

  it('"Undang lagi" opens the invite dialog with the revoked email filled in', async () => {
    serve();
    renderApp(<InvitationsPage />);
    fireEvent.click((await openMenu('magang@gmail.com')).getByRole('menuitem', { name: 'Undang lagi' }));
    const dialog = within(await screen.findByRole('dialog'));
    expect(dialog.getByLabelText('Email')).toHaveValue('magang@gmail.com');
  });
});

describe('resend (core-v2 D37)', () => {
  const resendCalls = (calls: RecordedCall[]) => calls.filter((call) => call.method === 'POST' && new URL(call.url).pathname.endsWith('/resend'));

  it.each([
    ['pending', 'yoga@digvation.id', 'inv-1'],
    ['expired', 'tono@digvation.id', 'inv-3'],
  ])('resends a %s invitation, closes, announces the new expiry and refreshes', async (_status, email, id) => {
    const { calls } = serve({ onWrite: () => envelope({ message: 'ok', invitation_id: id, expires_at: '2026-11-26T03:00:00Z' }) });
    renderApp(<InvitationsPage />);
    fireEvent.click((await openMenu(email)).getByRole('menuitem', { name: 'Kirim ulang' }));
    const dialog = within(await screen.findByRole('alertdialog', { name: 'Kirim ulang undangan?' }));
    expect(
      dialog.getByText(`Email baru dikirim ke ${email} dan berlaku 24 jam. Tautan di email sebelumnya tidak bisa dipakai lagi.`),
    ).toBeInTheDocument();
    const before = invitationCalls(calls).length;
    fireEvent.click(dialog.getByRole('button', { name: 'Kirim ulang' }));

    expect(await screen.findByText(new RegExp(`^Undangan dikirim ulang ke ${email}[.] Berlaku sampai .+[.]$`))).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    expect(resendCalls(calls).map((call) => new URL(call.url).pathname)).toEqual([`/invitations/${id}/resend`]);
    await waitFor(() => expect(invitationCalls(calls).length).toBeGreaterThan(before));
  });

  it('keeps the dialog open with the alert when the email is not delivered', async () => {
    const { calls } = serve({ onWrite: () => failure(503, 'INVITATION_DELIVERY_FAILED') });
    renderApp(<InvitationsPage />);
    fireEvent.click((await openMenu('yoga@digvation.id')).getByRole('menuitem', { name: 'Kirim ulang' }));
    const dialog = within(await screen.findByRole('alertdialog'));
    fireEvent.click(dialog.getByRole('button', { name: 'Kirim ulang' }));

    expect(await dialog.findByText('Email belum terkirim')).toBeInTheDocument();
    expect(
      dialog.getByText('Undangan tidak berubah dan tautan sebelumnya masih berlaku. Coba lagi dalam beberapa menit.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(dialog.getByRole('button', { name: 'Kirim ulang' })).toBeEnabled();
    expect(resendCalls(calls)).toHaveLength(1);
  });

  it.each(['INVITATION_ALREADY_ACCEPTED', 'INVITATION_ALREADY_REVOKED', 'CONFLICT'])(
    'explains %s as a changed status inside the dialog',
    async (code) => {
      serve({ onWrite: () => failure(409, code) });
      renderApp(<InvitationsPage />);
      fireEvent.click((await openMenu('yoga@digvation.id')).getByRole('menuitem', { name: 'Kirim ulang' }));
      const dialog = within(await screen.findByRole('alertdialog'));
      fireEvent.click(dialog.getByRole('button', { name: 'Kirim ulang' }));
      expect(await dialog.findByText('Status undangan baru saja berubah')).toBeInTheDocument();
      expect(dialog.getByText('Muat ulang halaman, lalu coba lagi.')).toBeInTheDocument();
    },
  );

  it('closes, shows a danger toast and refreshes the list on 404, as revoke does', async () => {
    const { calls } = serve({ onWrite: () => failure(404, 'INVITATION_NOT_FOUND') });
    renderApp(<InvitationsPage />);
    fireEvent.click((await openMenu('yoga@digvation.id')).getByRole('menuitem', { name: 'Kirim ulang' }));
    const before = invitationCalls(calls).length;
    fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Kirim ulang' }));

    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    expect(await screen.findByText('Undangan tidak ditemukan.')).toBeInTheDocument();
    await waitFor(() => expect(invitationCalls(calls).length).toBeGreaterThan(before));
  });

  it('returns focus to the row menu button when cancelled', async () => {
    serve();
    renderApp(<InvitationsPage />);
    fireEvent.click((await openMenu('yoga@digvation.id')).getByRole('menuitem', { name: 'Kirim ulang' }));
    fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Batal' }));
    await waitFor(() => expect(document.activeElement).toHaveAttribute('data-row-actions', 'inv-1'));
  });
});

describe('revoke', () => {
  it('revokes and announces it', async () => {
    const { calls } = serve({ onWrite: () => envelope({ message: 'ok', invitation_id: 'inv-1' }) });
    renderApp(<InvitationsPage />);
    fireEvent.click((await openMenu('yoga@digvation.id')).getByRole('menuitem', { name: 'Cabut undangan' }));
    expect(await screen.findByText(/Tautan yang dikirim ke yoga@digvation.id tidak bisa dipakai lagi/)).toBeInTheDocument();
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cabut undangan' }));
    expect(await screen.findByText('Undangan untuk yoga@digvation.id dicabut.')).toBeInTheDocument();
    expect(calls.some((call) => call.method === 'DELETE' && call.url.endsWith('/invitations/inv-1'))).toBe(true);
  });

  it.each([
    ['INVITATION_ALREADY_ACCEPTED', 'Undangan sudah diterima'],
    ['INVITATION_ALREADY_REVOKED', 'Undangan sudah dicabut'],
    ['CONFLICT', 'Status undangan baru saja berubah'],
  ])('closes and explains %s', async (code, message) => {
    const { calls } = serve({ onWrite: () => failure(409, code) });
    renderApp(<InvitationsPage />);
    fireEvent.click((await openMenu('yoga@digvation.id')).getByRole('menuitem', { name: 'Cabut undangan' }));
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Cabut undangan' }));
    expect(await screen.findByText(message)).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(invitationCalls(calls).length).toBeGreaterThan(1);
  });
});

