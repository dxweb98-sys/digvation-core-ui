import { Building2, Receipt } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { PERMISSIONS, type Permission } from '../../features/auth/permissions';
import { applicationRoutes } from '../router/application-routes';
import { isParkedPath } from '../parked-areas';
import { firstVisibleRoute, NAVIGATION_GROUPS, trailFor, visibleNavigation, type NavigationGroup } from './navigation-items';
import type { ShellCopy } from '../../shared/copy/shell-copy';

const groups: NavigationGroup[] = [
  { label: 'Customers', items: [{ label: 'Clients', to: '/clients', icon: Building2, permissions: [PERMISSIONS.CLIENTS_READ] }] },
  { label: 'Billing', items: [{ label: 'Invoices', to: '/invoices', icon: Receipt, permissions: [PERMISSIONS.BILLING_READ] }] },
];

describe('navigation visibility', () => {
  it('hides items and empty groups the operator may not open', () => {
    const canAny = (permissions: readonly Permission[]) => permissions.includes(PERMISSIONS.BILLING_READ);
    const visible = visibleNavigation(groups, canAny);
    expect(visible.map((group) => group.label)).toEqual(['Billing']);
    expect(firstVisibleRoute(visible)).toBe('/invoices');
  });

  it('never sends home to itself', () => {
    const withHome: NavigationGroup[] = [
      { label: 'Overview', items: [{ label: 'Home', to: '/', icon: Building2, permissions: [] }] },
      ...groups,
    ];
    expect(firstVisibleRoute(visibleNavigation(withHome, () => false))).toBeUndefined();
    expect(firstVisibleRoute(visibleNavigation(withHome, () => true))).toBe('/clients');
  });

  it('has no start route without any access', () => {
    expect(firstVisibleRoute(visibleNavigation(groups, () => false))).toBeUndefined();
  });
});

describe('parked areas', () => {
  it('leaves every parked area out of the menu and the router', () => {
    const menu = NAVIGATION_GROUPS.flatMap((group) => group.items.map((item) => item.to));
    expect(menu).toEqual(['/', '/clients', '/users', '/invitations', '/roles', '/audit', '/business-types']);
    const routed = (applicationRoutes.find((route) => route.path === '/')?.children ?? [])
      .map((route) => `/${route.path ?? ''}`);
    expect(routed.filter(isParkedPath)).toEqual([]);
  });
});

describe('menu groups', () => {
  const copy = {
    groups: { Overview: 'Ringkasan', Commercial: 'Komersial', Access: 'Akses', 'Master data': 'Data master' },
    items: { '/clients': 'Klien', '/business-types': 'Jenis usaha' },
    productContext: 'Control Center',
  } as unknown as ShellCopy;

  it('orders Overview, Commercial, Access, Master data', () => {
    expect(NAVIGATION_GROUPS.map((group) => group.label)).toEqual(['Overview', 'Commercial', 'Access', 'Master data']);
  });

  it('shows Master data with clients.read and hides the group without it', () => {
    const only = (held: Permission[]) => (permissions: readonly Permission[]) =>
      permissions.length === 0 || permissions.some((permission) => held.includes(permission));
    const withRead = visibleNavigation(NAVIGATION_GROUPS, only([PERMISSIONS.CLIENTS_READ]));
    expect(withRead.find((group) => group.label === 'Master data')?.items.map((item) => item.to)).toEqual(['/business-types']);
    const without = visibleNavigation(NAVIGATION_GROUPS, only([PERMISSIONS.USERS_READ]));
    expect(without.map((group) => group.label)).not.toContain('Master data');
  });

  it('builds the Komersial and Data master breadcrumbs', () => {
    expect(trailFor('/clients', copy).map((part) => part.label)).toEqual(['Komersial', 'Klien']);
    expect(trailFor('/business-types', copy).map((part) => part.label)).toEqual(['Data master', 'Jenis usaha']);
  });
});
