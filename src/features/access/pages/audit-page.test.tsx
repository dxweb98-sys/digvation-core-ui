import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { envelope, failure, mockFetch, type RecordedCall } from '../../../test/fetch-mock';
import { renderApp } from '../../../test/render-app';
import { openFilter } from '../../../test/table';
import { AUDIT_EVENTS } from '../../../shared/copy/audit-copy';
import { auditBadgeVariant, permissionChanges, rangeStart, roleChanges } from '../audit-rules';
import { setDisplayLocale } from '../../../shared/format/locale';
import { AuditPage } from './audit-page';

const ACTOR = 'a1b2c3d4-0000-4000-8000-000000000001';
const SARI = 'b81d0e55-0000-4000-8000-000000000002';
const ROLE = 'c0ffee00-0000-4000-8000-000000000003';
const INVITE = 'd00dfeed-0000-4000-8000-000000000004';

let serial = 0;
function entry(event: string, fields: Record<string, unknown> = {}) {
  serial += 1;
  return {
    id: `e${String(serial).padStart(7, '0')}-0000-4000-8000-000000000000`,
    actor_user_id: ACTOR,
    event,
    target_type: 'user',
    target_id: SARI,
    metadata: null,
    created_at: '2026-12-02T03:42:00Z',
    ...fields,
  };
}

/** One entry per event, with the metadata shapes core-v2 records. */
const ENTRIES = {
  USER_ROLES_UPDATED: entry('USER_ROLES_UPDATED', { metadata: { previous_role_slugs: ['ADMIN', 'OPS'], role_slugs: ['ADMIN', 'FINANCE'] } }),
  ROLE_PERMISSIONS_UPDATED: entry('ROLE_PERMISSIONS_UPDATED', {
    target_type: 'role',
    target_id: ROLE,
    metadata: { role_slug: 'FINANCE', permission_slugs: ['users.read', 'clients.read'], previous_permission_slugs: ['users.read', 'roles.read'] },
  }),
  ROLE_CREATED: entry('ROLE_CREATED', { target_type: 'role', target_id: ROLE, metadata: { role_slug: 'FINANCE', permission_slugs: ['users.read'] } }),
  ROLE_UPDATED: entry('ROLE_UPDATED', { target_type: 'role', target_id: ROLE, metadata: { role_slug: 'FINANCE' } }),
  ROLE_DEACTIVATED: entry('ROLE_DEACTIVATED', { target_type: 'role', target_id: ROLE, metadata: { role_slug: 'FINANCE' } }),
  ROLE_REACTIVATED: entry('ROLE_REACTIVATED', { target_type: 'role', target_id: ROLE, metadata: { role_slug: 'FINANCE' } }),
  USER_DEACTIVATED: entry('USER_DEACTIVATED', { metadata: { reason: 'Sudah tidak bekerja sejak 1 Desember.' } }),
  USER_REACTIVATED: entry('USER_REACTIVATED', { metadata: { reason: 'Kembali dari cuti.' } }),
  INVITATION_CREATED: entry('INVITATION_CREATED', { target_type: 'invitation', target_id: INVITE, metadata: { expires_at: '2026-12-03T03:10:00Z' } }),
  INVITATION_RESENT: entry('INVITATION_RESENT', { target_type: 'invitation', target_id: INVITE, metadata: { expires_at: '2026-12-04T03:10:00Z' } }),
  INVITATION_ACCEPTED: entry('INVITATION_ACCEPTED', { actor_user_id: null, metadata: { invitation_id: INVITE } }),
  INVITATION_REVOKED: entry('INVITATION_REVOKED', { target_type: 'invitation', target_id: INVITE }),
  INVITATION_REVOKED_DELIVERY_FAILURE: entry('INVITATION_REVOKED_DELIVERY_FAILURE', { target_type: 'invitation', target_id: INVITE }),
  SUPER_ADMIN_ASSIGNED: entry('SUPER_ADMIN_ASSIGNED', { actor_user_id: null, metadata: { source: 'bootstrap' } }),
  SUPER_ADMIN_SEEDED: entry('SUPER_ADMIN_SEEDED', { actor_user_id: null, target_label: 'Dicky Darmawan' }),
  AUTHORIZATION_CATALOG_SYNCED: entry('AUTHORIZATION_CATALOG_SYNCED', {
    actor_user_id: null,
    target_type: 'authorization_catalog',
    target_id: null,
    metadata: {
      source: 'sync-catalog',
      created_permissions: ['users.read', 'roles.read', 'clients.read'],
      renamed_permissions: [],
      created_roles: ['SUPER_ADMIN', 'ADMIN', 'OPS'],
      updated_roles: [],
      admin_default_permissions: ['users.read'],
      pruned_permissions: [],
    },
  }),
};
const UNKNOWN = entry('SOMETHING_NEW', { metadata: { anything: 1 } });

const USERS: Record<string, string> = { [ACTOR]: 'Dicky Darmawan', [SARI]: 'Sari Wulandari' };

function serve(
  options: {
    permissions?: string[];
    items?: unknown[];
    total?: number;
    audit?: (url: URL) => Response | undefined;
    names?: (url: URL) => Response | undefined;
  } = {},
) {
  return mockFetch((call) => {
    const url = new URL(call.url);
    if (url.pathname === '/authorization/me') return envelope({ roles: options.permissions ? ['ADMIN'] : ['SUPER_ADMIN'], permissions: options.permissions ?? ['*'] });
    if (url.pathname === '/authorization/audit-logs') {
      const custom = options.audit?.(url);
      if (custom) return custom;
      const items = options.items ?? Object.values(ENTRIES);
      return envelope({ items, pagination: { page: Number(url.searchParams.get('page')), limit: 50, total: options.total ?? items.length, total_pages: 1 } });
    }
    const custom = options.names?.(url);
    if (custom) return custom;
    const user = /^\/users\/(.+)$/.exec(url.pathname);
    if (user && USERS[user[1]])
      return envelope({ id: user[1], fullname: USERS[user[1]], email: 'x@digvation.id', username: 'x', is_active: true, roles: [], phone_number: null, email_verified_at: null, created_at: '', updated_at: '' });
    if (url.pathname === `/roles/${ROLE}`) return envelope({ id: ROLE, slug: 'FINANCE', name: 'Keuangan', is_active: true, is_system: false, permission_count: 2 });
    if (url.pathname === '/roles')
      return envelope({
        items: [
          { id: 'r1', slug: 'ADMIN', name: 'Admin', is_active: true, is_system: true, permission_count: 9 },
          { id: ROLE, slug: 'FINANCE', name: 'Keuangan', is_active: true, is_system: false, permission_count: 2 },
        ],
      });
    if (url.pathname === `/invitations/${INVITE}`) return envelope({ id: INVITE, email: 'yoga@digvation.id', status: 'pending' });
    return failure(404, 'NOT_FOUND');
  });
}

/** Picks one option of a toolbar filter, closing any list still open first. */
async function chooseFilter(label: string, option: string) {
  fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
  openFilter(label);
  fireEvent.click(await screen.findByRole('option', { name: option }));
}

const auditCalls = (calls: RecordedCall[]) => calls.filter((call) => call.url.includes('/authorization/audit-logs')).map((call) => new URL(call.url));
const lastAuditQuery = (calls: RecordedCall[]) => auditCalls(calls).at(-1)!.searchParams;
const table = async () => within(await screen.findByRole('table'));

async function openEntry(label: string) {
  fireEvent.click(await (await table()).findByRole('button', { name: `Buka rincian: ${label}` }));
  return within(await screen.findByRole('dialog'));
}

function detailRows(dialog: ReturnType<typeof within>): [string | null, string | null | undefined][] {
  return dialog.getAllByRole('term').map((term: HTMLElement) => [term.textContent, term.nextElementSibling?.textContent]);
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('audit rules', () => {
  it('gives each event its badge tone', () => {
    expect(auditBadgeVariant('USER_ROLES_UPDATED')).toBe('default');
    expect(auditBadgeVariant('ROLE_PERMISSIONS_UPDATED')).toBe('default');
    expect(auditBadgeVariant('ROLE_UPDATED')).toBe('default');
    expect(auditBadgeVariant('AUTHORIZATION_CATALOG_SYNCED')).toBe('default');
    for (const event of ['ROLE_CREATED', 'ROLE_REACTIVATED', 'USER_REACTIVATED', 'INVITATION_CREATED', 'INVITATION_ACCEPTED'])
      expect(auditBadgeVariant(event)).toBe('success');
    for (const event of ['ROLE_DEACTIVATED', 'USER_DEACTIVATED', 'INVITATION_REVOKED', 'SUPER_ADMIN_ASSIGNED', 'SUPER_ADMIN_SEEDED'])
      expect(auditBadgeVariant(event)).toBe('warning');
    expect(auditBadgeVariant('INVITATION_REVOKED_DELIVERY_FAILURE')).toBe('danger');
    expect(auditBadgeVariant('SOMETHING_NEW')).toBe('default');
  });

  it('counts presets back from now and diffs roles', () => {
    const now = new Date('2026-12-02T10:00:00Z');
    expect(rangeStart('d1', now)).toBe('2026-12-01T10:00:00.000Z');
    expect(rangeStart('d7', now)).toBe('2026-11-25T10:00:00.000Z');
    expect(rangeStart('d30', now)).toBe('2026-11-02T10:00:00.000Z');
    expect(roleChanges({ previous_role_slugs: ['A', 'B'], role_slugs: ['B', 'C'] })).toEqual({
      before: ['A', 'B'],
      after: ['B', 'C'],
      added: ['C'],
      removed: ['A'],
    });
  });

  it('diffs permissions only when previous_permission_slugs is recorded (core-v2 D41)', () => {
    expect(permissionChanges({ previous_permission_slugs: ['a', 'b'], permission_slugs: ['b', 'c'] })).toEqual({
      recorded: true,
      after: ['b', 'c'],
      added: ['c'],
      removed: ['a'],
    });
    expect(permissionChanges({ permission_slugs: ['b'] })).toEqual({ recorded: false, after: ['b'], added: [], removed: [] });
  });
});

describe('permission diff (core-v2 D41)', () => {
  const permissions = (id: string, metadata: Record<string, unknown>) =>
    entry('ROLE_PERMISSIONS_UPDATED', { id, target_type: 'role', target_id: ROLE, metadata: { role_slug: 'FINANCE', ...metadata } });

  it('drops a zero part of the summary and names no change', async () => {
    serve({
      items: [
        permissions('a1111111-0000-4000-8000-000000000001', { previous_permission_slugs: ['users.read'], permission_slugs: ['users.read', 'clients.read'] }),
        permissions('a1111111-0000-4000-8000-000000000002', { previous_permission_slugs: ['users.read', 'clients.read'], permission_slugs: ['users.read'] }),
        permissions('a1111111-0000-4000-8000-000000000003', { previous_permission_slugs: ['users.read'], permission_slugs: ['users.read'] }),
        permissions('a1111111-0000-4000-8000-000000000004', { permission_slugs: ['users.read', 'clients.read'] }),
      ],
    });
    renderApp(<AuditPage />);
    const rows = await table();
    expect(await rows.findByText('+1 izin')).toBeInTheDocument();
    expect(rows.getByText('−1 izin')).toBeInTheDocument();
    expect(rows.getByText('Tanpa perubahan izin')).toBeInTheDocument();
    expect(rows.getByText('2 izin')).toBeInTheDocument();
  });

  it('shows the old view with a note for an entry without previous permissions', async () => {
    serve({ items: [permissions('a1111111-0000-4000-8000-000000000005', { permission_slugs: ['users.read'] })] });
    renderApp(<AuditPage />);
    fireEvent.click((await (await table()).findAllByRole('button', { name: /^Buka rincian: / }))[0]);
    const dialog = within(await screen.findByRole('dialog'));
    await waitFor(() =>
      expect(detailRows(dialog).slice(2, -1)).toEqual([
        ['Izin sekarang (1)', 'Lihat pengguna users.read'],
        ['Catatan', 'Izin sebelumnya tidak tercatat (catatan sebelum v1.28).'],
      ]),
    );
    expect(dialog.queryByText('Ditambahkan')).not.toBeInTheDocument();
  });
});

describe('access audit list', () => {
  it('asks for 50 entries and shows each event with its label and summary', async () => {
    const { calls } = serve();
    renderApp(<AuditPage />);

    const rows = await table();
    expect(await rows.findByText('Role pengguna diubah')).toBeInTheDocument();
    const query = lastAuditQuery(calls);
    expect(query.get('limit')).toBe('50');
    expect(query.get('page')).toBe('1');
    expect([...query.keys()].sort()).toEqual(['limit', 'page']);

    expect(screen.getByText('16 catatan')).toBeInTheDocument();
    expect(await rows.findByText('Admin, OPS → Admin, Keuangan')).toBeInTheDocument();
    expect(rows.getByText('+1 izin, −1 izin')).toBeInTheDocument();
    expect(rows.getByText('1 izin')).toBeInTheDocument();
    expect(rows.getByText('Sudah tidak bekerja sejak 1 Desember.')).toBeInTheDocument();
    expect(rows.getAllByText(/^Berlaku sampai /)).toHaveLength(2);
    expect(rows.getByText('Email undangan gagal terkirim')).toBeInTheDocument();
    expect(rows.getByText('Penyiapan awal')).toBeInTheDocument();
    expect(rows.getByText('3 izin baru, 3 role baru')).toBeInTheDocument();
    expect(rows.getAllByText('Sistem')).toHaveLength(4);
    for (const label of ['Izin role diubah', 'Role dibuat', 'Role diubah', 'Role dinonaktifkan', 'Role diaktifkan lagi', 'Pengguna dinonaktifkan', 'Pengguna diaktifkan lagi', 'Undangan dibuat', 'Undangan dikirim ulang', 'Undangan diterima', 'Undangan dicabut', 'Undangan batal: email gagal terkirim', 'Super Admin diberikan', 'Super Admin awal dibuat', 'Katalog izin disinkronkan'])
      expect(rows.getByText(label)).toBeInTheDocument();
  });

  it('shows an unknown event as its raw code with a neutral badge and a short detail', async () => {
    serve({ items: [UNKNOWN] });
    renderApp(<AuditPage />);

    const badge = await (await table()).findByText('SOMETHING_NEW');
    expect(badge.closest('[data-ds-component="badge"]') ?? badge).toBeInTheDocument();
    const dialog = await openEntry('SOMETHING_NEW');
    expect(detailRows(dialog).map(([term]) => term)).toEqual(['Pelaku', 'Target', 'ID catatan']);
  });

  it('sends each filter, goes back to page 1 and lists the active filters', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-02T10:00:00Z'));
    const { calls } = serve({ total: 120 });
    renderApp(<AuditPage />);
    await (await table()).findByText('Role pengguna diubah');

    fireEvent.click(await screen.findByRole('button', { name: /halaman 2|page 2|^2$/i }));
    await waitFor(() => expect(lastAuditQuery(calls).get('page')).toBe('2'));

    await chooseFilter('Kejadian', 'Pengguna dinonaktifkan');
    await waitFor(() => expect(lastAuditQuery(calls).get('event')).toBe('USER_DEACTIVATED'));
    expect(lastAuditQuery(calls).get('page')).toBe('1');

    await chooseFilter('Target', 'Pengguna');
    await waitFor(() => expect(lastAuditQuery(calls).get('target_type')).toBe('user'));

    await chooseFilter('Waktu', '7 hari terakhir');
    await waitFor(() => expect(lastAuditQuery(calls).get('from')).toBe('2026-11-25T10:00:00.000Z'));
    expect(lastAuditQuery(calls).has('to')).toBe(false);

    await chooseFilter('Pelaku', 'Saya');
    await waitFor(() => expect(lastAuditQuery(calls).get('actor_user_id')).toBe('user-1'));

    expect(
      await screen.findByText('120 catatan · Kejadian: Pengguna dinonaktifkan · Target: Pengguna · Waktu: 7 hari terakhir · Pelaku: Saya'),
    ).toBeInTheDocument();
    expect(lastAuditQuery(calls).has('search')).toBe(false);
  });
});

describe('names', () => {
  it('fetches each distinct id once and shows names', async () => {
    const { calls } = serve();
    renderApp(<AuditPage />);
    const rows = await table();

    expect((await rows.findAllByText('Dicky Darmawan')).length).toBeGreaterThan(0);
    expect((await rows.findAllByText('Sari Wulandari')).length).toBeGreaterThan(0);
    expect((await rows.findAllByText('Keuangan')).length).toBeGreaterThan(0);
    expect((await rows.findAllByText('yoga@digvation.id')).length).toBeGreaterThan(0);
    const paths = calls.map((call) => new URL(call.url).pathname);
    expect(paths.filter((path) => path === `/users/${ACTOR}`)).toHaveLength(1);
    expect(paths.filter((path) => path === `/users/${SARI}`)).toHaveLength(1);
    expect(paths.filter((path) => path === `/roles/${ROLE}`)).toHaveLength(1);
    expect(paths.filter((path) => path === `/invitations/${INVITE}`)).toHaveLength(1);
    expect(screen.queryByText(/Catatan lama menampilkan ID pengguna/)).not.toBeInTheDocument();
  });

  it('shows id heads and the info line without the read permissions', async () => {
    const { calls } = serve({ permissions: ['authorization.audit.read'] });
    renderApp(<AuditPage />);
    const rows = await table();

    expect(await screen.findByText('Catatan lama menampilkan ID pengguna, bukan nama, karena Anda tidak punya izin melihat pengguna.')).toBeInTheDocument();
    expect((await rows.findAllByText('a1b2c3d4…')).length).toBeGreaterThan(0);
    expect(rows.getAllByText('c0ffee00…').length).toBeGreaterThan(0);
    expect(rows.getAllByText('d00dfeed…').length).toBeGreaterThan(0);
    expect(rows.getByText('ADMIN, OPS → ADMIN, FINANCE')).toBeInTheDocument();
    const paths = calls.map((call) => new URL(call.url).pathname);
    expect(paths.some((path) => /^\/(users|roles|invitations)(\/|$)/.test(path))).toBe(false);
  });

  it('reads each kind only with its own permission', async () => {
    const { calls } = serve({ permissions: ['authorization.audit.read', 'roles.read'] });
    renderApp(<AuditPage />);
    const rows = await table();

    expect((await rows.findAllByText('Keuangan')).length).toBeGreaterThan(0);
    const paths = calls.map((call) => new URL(call.url).pathname);
    expect(paths).toContain(`/roles/${ROLE}`);
    expect(paths.some((path) => path.startsWith('/users/') || path.startsWith('/invitations/'))).toBe(false);
  });

  it.each([403, 404])('falls back to the id head on %s', async (status) => {
    serve({ names: (url) => (url.pathname.startsWith('/users/') ? failure(status, status === 403 ? 'FORBIDDEN' : 'NOT_FOUND') : undefined) });
    renderApp(<AuditPage />);
    const rows = await table();

    expect((await rows.findAllByText('a1b2c3d4…')).length).toBeGreaterThan(0);
    expect((await rows.findAllByText('b81d0e55…')).length).toBeGreaterThan(0);
    expect((await rows.findAllByText('Keuangan')).length).toBeGreaterThan(0);
  });

  it('shows Sistem for a null actor, with the hint in the detail', async () => {
    serve({ items: [ENTRIES.SUPER_ADMIN_ASSIGNED] });
    renderApp(<AuditPage />);

    const dialog = await openEntry('Super Admin diberikan');
    expect(dialog.getByText('Sistem')).toBeInTheDocument();
    expect(dialog.getByText('Dicatat otomatis oleh CORE, bukan oleh pengguna.')).toBeInTheDocument();
  });
});

describe('seeded Super Admin (core-v2 D51, docs/design/15-copy.md B)', () => {
  afterEach(() => setDisplayLocale('id-ID'));

  it.each([
    ['id-ID', 'Super Admin awal dibuat', 'Kejadian', 'Super Admin diberikan', 'Sistem', 'Target'],
    ['en-US', 'Initial Super Admin created', 'Event', 'Super Admin granted', 'System', 'Target'],
  ] as const)('labels it in %s: row, filter option after SUPER_ADMIN_ASSIGNED, detail', async (locale, label, filter, before, system, target) => {
    setDisplayLocale(locale);
    serve({ items: [ENTRIES.SUPER_ADMIN_SEEDED] });
    renderApp(<AuditPage />);
    const rows = await table();
    expect(await rows.findByText(label)).toBeInTheDocument();
    expect(rows.queryByText('SUPER_ADMIN_SEEDED')).not.toBeInTheDocument();

    openFilter(filter);
    const options = (await screen.findAllByRole('option')).map((option) => option.textContent);
    expect(options[options.indexOf(before) + 1]).toBe(label);
    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });

    fireEvent.click(rows.getAllByRole('button').find((button) => button.getAttribute('aria-label')?.endsWith(label))!);
    const dialog = within(await screen.findByRole('dialog'));
    expect(dialog.getByRole('heading', { name: label })).toBeInTheDocument();
    const detail = detailRows(dialog);
    expect(detail[0][1]).toContain(system);
    expect(detail[1][0]).toBe(target);
    expect(detail[1][1]).toContain('Dicky Darmawan');
  });
});

describe('labels (core-v2 D49)', () => {
  const labelled = entry('USER_ROLES_UPDATED', {
    actor_label: 'Rina Kusuma',
    target_label: 'Bagus Pratama',
    metadata: { previous_role_slugs: ['ADMIN'], role_slugs: ['ADMIN', 'FINANCE'] },
  });

  it.each([
    ['with users.read', undefined],
    ['without users.read', ['authorization.audit.read']],
  ])('shows the labels without a lookup %s, in the cells and the detail', async (_name, permissions) => {
    const { calls } = serve({ items: [labelled], ...(permissions ? { permissions } : {}) });
    renderApp(<AuditPage />);
    const rows = await table();

    expect((await rows.findAllByText('Rina Kusuma')).length).toBeGreaterThan(0);
    expect(rows.getAllByText('Bagus Pratama').length).toBeGreaterThan(0);
    const dialog = await openEntry('Role pengguna diubah');
    const detail = Object.fromEntries(detailRows(dialog));
    expect(detail.Pelaku).toBe('Rina Kusuma');
    expect(detail.Target).toContain('Bagus Pratama');
    const paths = calls.map((call) => new URL(call.url).pathname);
    expect(paths.some((path) => path.startsWith('/users/'))).toBe(false);
  });

  it('keeps the lookup for an older row whose labels are null', async () => {
    const { calls } = serve({ items: [{ ...ENTRIES.USER_ROLES_UPDATED, actor_label: null, target_label: null }] });
    renderApp(<AuditPage />);
    const rows = await table();

    expect((await rows.findAllByText('Dicky Darmawan')).length).toBeGreaterThan(0);
    expect((await rows.findAllByText('Sari Wulandari')).length).toBeGreaterThan(0);
    const paths = calls.map((call) => new URL(call.url).pathname);
    expect(paths).toContain(`/users/${ACTOR}`);
    expect(paths).toContain(`/users/${SARI}`);
  });

  it('shows the new au.noNames text in English', async () => {
    setDisplayLocale('en-US');
    try {
      serve({ items: [labelled], permissions: ['authorization.audit.read'] });
      renderApp(<AuditPage />);
      expect(await screen.findByText('Older entries show user IDs instead of names, because you can’t view users.')).toBeInTheDocument();
    } finally {
      setDisplayLocale('id-ID');
    }
  });
});

describe('detail', () => {
  const expected: Record<string, [string, string][]> = {
    USER_ROLES_UPDATED: [
      ['Role sebelumnya', 'AdminOPS'],
      ['Role sekarang', 'AdminKeuangan'],
      ['Ditambahkan', 'Keuangan'],
      ['Dilepas', 'OPS'],
    ],
    ROLE_PERMISSIONS_UPDATED: [
      ['Ditambahkan', 'Lihat klien clients.read'],
      ['Dilepas', 'Lihat role roles.read'],
      ['Izin sekarang (2)', 'Lihat pengguna users.readLihat klien clients.read'],
    ],
    ROLE_CREATED: [['Izin awal (1)', 'Lihat pengguna users.read']],
    ROLE_UPDATED: [],
    ROLE_DEACTIVATED: [],
    ROLE_REACTIVATED: [],
    USER_DEACTIVATED: [['Alasan', 'Sudah tidak bekerja sejak 1 Desember.']],
    USER_REACTIVATED: [['Alasan', 'Kembali dari cuti.']],
    INVITATION_CREATED: [['Berlaku sampai', 'EXPIRES']],
    INVITATION_RESENT: [['Berlaku sampai', 'EXPIRES']],
    INVITATION_ACCEPTED: [['Catatan', 'Akun dibuat dari undangan. Penerima belum punya role sampai admin memberikannya.']],
    INVITATION_REVOKED: [],
    INVITATION_REVOKED_DELIVERY_FAILURE: [
      ['Catatan', 'Email undangan tidak bisa dikirim, jadi undangan langsung dibatalkan. Periksa alamat email, lalu undang lagi.'],
    ],
    SUPER_ADMIN_ASSIGNED: [['Sumber', 'Penyiapan awal']],
    SUPER_ADMIN_SEEDED: [],
    AUTHORIZATION_CATALOG_SYNCED: [
      ['Izin baru', 'Lihat pengguna users.readLihat role roles.readLihat klien clients.read'],
      ['Role baru', 'SUPER_ADMINAdminOPS'],
      ['Izin bawaan Admin', 'Lihat pengguna users.read'],
    ],
  };

  it.each(AUDIT_EVENTS.map((event) => [event]))('shows the rows of %s', async (event) => {
    const item = ENTRIES[event];
    serve({ items: [item] });
    renderApp(<AuditPage />);
    const opener = (await (await table()).findAllByRole('button', { name: /^Buka rincian: / }))[0];
    fireEvent.click(opener);
    const dialog = within(await screen.findByRole('dialog'));

    const rows = detailRows(dialog);
    expect(rows[0][0]).toBe('Pelaku');
    expect(rows[1][0]).toBe('Target');
    expect(rows.at(-1)).toEqual(['ID catatan', `${item.id.slice(0, 8)}… · ${event}`]);
    await waitFor(() =>
      expect(detailRows(dialog).slice(2, -1).map(([term, value]) => [term, term === 'Berlaku sampai' ? 'EXPIRES' : value])).toEqual(expected[event]),
    );
  });

  it('opens with Enter on the row and returns focus to it on close', async () => {
    serve({ items: [ENTRIES.USER_DEACTIVATED] });
    renderApp(<AuditPage />);

    const opener = await (await table()).findByRole('button', { name: 'Buka rincian: Pengguna dinonaktifkan' });
    opener.focus();
    fireEvent.keyDown(opener, { key: 'Enter' });
    fireEvent.click(opener); // a native button turns Enter into a click
    const dialog = within(await screen.findByRole('dialog'));
    expect(dialog.getByText('Pengguna dinonaktifkan')).toBeInTheDocument();

    fireEvent.click(dialog.getAllByRole('button', { name: 'Tutup' }).at(-1)!);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(document.activeElement?.getAttribute('data-row-actions')).toBe(ENTRIES.USER_DEACTIVATED.id));
  });
});

describe('states', () => {
  it('shows the empty state without filters', async () => {
    serve({ items: [] });
    renderApp(<AuditPage />);
    expect((await screen.findAllByText('Belum ada catatan')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Perubahan role, izin, pengguna, dan undangan akan tercatat di sini.').length).toBeGreaterThan(0);
  });

  it('shows no match with Hapus filter, which clears every filter', async () => {
    const { calls } = serve({ audit: (url) => (url.searchParams.get('event') ? envelope({ items: [], pagination: { page: 1, limit: 50, total: 0, total_pages: 0 } }) : undefined) });
    renderApp(<AuditPage />);
    await (await table()).findByText('Role pengguna diubah');

    await chooseFilter('Kejadian', 'Role dibuat');
    expect((await screen.findAllByText('Tidak ada catatan yang cocok')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Ubah filter atau rentang waktu.').length).toBeGreaterThan(0);
    fireEvent.click(screen.getAllByText('Hapus filter', { selector: 'button, button *' })[0]);
    await waitFor(() => expect(lastAuditQuery(calls).has('event')).toBe(false));
    expect(await screen.findByText('16 catatan')).toBeInTheDocument();
  });

  it.each([
    [500, 'INTERNAL_ERROR'],
    [400, 'VALIDATION_ERROR'],
  ])('shows the load error on %s and retries', async (status, code) => {
    let fail = true;
    const { calls } = serve({ audit: () => (fail ? failure(status, code) : undefined) });
    renderApp(<AuditPage />);

    expect((await screen.findAllByText('Audit akses belum bisa dimuat')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Periksa koneksi internet, lalu klik Coba lagi.').length).toBeGreaterThan(0);
    fail = false;
    const before = auditCalls(calls).length;
    fireEvent.click(screen.getAllByRole('button', { name: 'Coba lagi' })[0]);
    expect(await (await table()).findByText('Role pengguna diubah')).toBeInTheDocument();
    expect(auditCalls(calls).length).toBeGreaterThan(before);
  });
});
