import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setDisplayLocale } from '../format/locale';
import { useAuditCopy } from './audit-copy';
import { useClientsCopy } from './clients-copy';
import { COMMON_COPY } from './common-copy';
import { useInvitationsCopy } from './invitations-copy';
import { useRolesCopy } from './roles-copy';
import { useUsersCopy } from './users-copy';

function copies() {
  return renderHook(() => ({
    users: useUsersCopy(),
    roles: useRolesCopy(),
    clients: useClientsCopy(),
    invitations: useInvitationsCopy(),
    audit: useAuditCopy(),
  })).result.current;
}

describe('EN count texts (docs/design/14-copy.md, table A)', () => {
  beforeEach(() => setDisplayLocale('en-US'));
  afterEach(() => setDisplayLocale('id-ID'));

  it('uses the singular for 1 and the plural for 2', () => {
    const { users, roles, clients, invitations, audit } = copies();
    const rows: [string, string, string][] = [
      [users.total(1), users.total(2), '1 user|2 users'],
      [users.showing(1, 1), users.showing(2, 2), 'Showing 1 of 1 user|Showing 2 of 2 users'],
      [users.roles.permissionCount(1), users.roles.permissionCount(2), '1 permission|2 permissions'],
      [clients.total(1), clients.total(2), '1 client|2 clients'],
      [roles.count(1), roles.count(2), '1 role|2 roles'],
      [roles.usedBy(1), roles.usedBy(2), '1 user|2 users'],
      [roles.chosenCount(1, 1), roles.chosenCount(2, 2), '1 of 1 permission chosen|2 of 2 permissions chosen'],
      [
        roles.appliesNext(1),
        roles.appliesNext(2),
        'Changes apply right away for 1 user. They don’t need to sign in again.|Changes apply right away for 2 users. They don’t need to sign in again.',
      ],
      [
        roles.deactivateMessage(1),
        roles.deactivateMessage(2),
        '1 user has this role. They stop receiving its permissions right away. The role is kept for history and can be reactivated.|2 users have this role. They stop receiving its permissions right away. The role is kept for history and can be reactivated.',
      ],
      [invitations.total(1), invitations.total(2), '1 invitation|2 invitations'],
      [invitations.hoursLeft(1), invitations.hoursLeft(2), '1 hour left|2 hours left'],
      [audit.count(1), audit.count(2), '1 entry|2 entries'],
      [audit.showing(1), audit.showing(2), 'Showing 1 entry|Showing 2 entries'],
      [audit.permissionCount(1), audit.permissionCount(2), '1 permission|2 permissions'],
      [audit.permissionDiff(1, 1), audit.permissionDiff(2, 2), '+1 permission, −1 permission|+2 permissions, −2 permissions'],
    ];
    for (const [one, two, expected] of rows) expect(`${one}|${two}`).toBe(expected);
  });

  it('follows the total, not the shown count, where the table says so', () => {
    const { users, roles } = copies();
    expect(users.showing(2, 5)).toBe('Showing 2 of 5 users');
    expect(roles.chosenCount(1, 5)).toBe('1 of 5 permissions chosen');
  });

  it('gives the singular to the other EN count texts too', () => {
    const { users, audit } = copies();
    expect(`${users.pending(1)}|${users.pending(2)}`).toBe('1 pending invitation|2 pending invitations');
    expect(`${audit.syncSummary(1, 1)}|${audit.syncSummary(2, 2)}`).toBe(
      '1 new permission, 1 new role|2 new permissions, 2 new roles',
    );
    const { maxLength } = COMMON_COPY['en-US'];
    expect(`${maxLength(1)}|${maxLength(2)}`).toBe('Up to 1 character.|Up to 2 characters.');
  });
});

describe('change roles ROLE_NOT_ASSIGNABLE (table B)', () => {
  afterEach(() => setDisplayLocale('id-ID'));

  it('reads as the table gives it in both locales', () => {
    setDisplayLocale('id-ID');
    expect(copies().users.roles.errors('Ana').ROLE_NOT_ASSIGNABLE).toEqual([
      'Daftar role berubah',
      'Ada role yang sudah tidak aktif. Daftar role sudah dimuat ulang, periksa lagi pilihan Anda.',
    ]);
    setDisplayLocale('en-US');
    expect(copies().users.roles.errors('Ana').ROLE_NOT_ASSIGNABLE).toEqual([
      'Roles changed',
      'A role is no longer active. The roles were reloaded, so check your choice again.',
    ]);
  });
});
