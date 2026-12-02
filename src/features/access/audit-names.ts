import { useQueries } from '@tanstack/react-query';
import { PERMISSIONS } from '../auth/permissions';
import { usePermissions } from '../auth/use-permissions';
import { accessApi, type AuditItem } from './access-api';
import { accessKeys, useRoles } from './access-queries';
import { auditNameIds } from './audit-rules';

const NAME_QUERY = { staleTime: 5 * 60 * 1000, retry: false } as const;

/**
 * Names for the ids on one audit page: one GET per distinct id, in parallel,
 * cached by react-query, each only with the read permission it needs. A name
 * missing (no permission, 403, 404 or not loaded yet) is undefined; the page
 * then shows the id head.
 */
export function useAuditNames(items: readonly AuditItem[]) {
  const { can } = usePermissions();
  const canUsers = can(PERMISSIONS.USERS_READ);
  const canRoles = can(PERMISSIONS.ROLES_READ);
  const canInvitations = can(PERMISSIONS.USERS_INVITE);
  const ids = auditNameIds(items);

  const users = useQueries({
    queries: (canUsers ? ids.users : []).map((id) => ({
      ...NAME_QUERY,
      queryKey: [...accessKeys.all, 'user', id] as const,
      queryFn: () => accessApi.user(id),
    })),
  });
  const roles = useQueries({
    queries: (canRoles ? ids.roles : []).map((id) => ({
      ...NAME_QUERY,
      queryKey: [...accessKeys.all, 'role', id] as const,
      queryFn: () => accessApi.role(id),
    })),
  });
  const invitations = useQueries({
    queries: (canInvitations ? ids.invitations : []).map((id) => ({
      ...NAME_QUERY,
      queryKey: [...accessKeys.all, 'invitation', id] as const,
      queryFn: () => accessApi.invitation(id),
    })),
  });
  const roleList = useRoles(canRoles);

  const userNames = new Map(users.flatMap((query) => (query.data ? [[query.data.id, query.data.fullname] as const] : [])));
  const roleNames = new Map(roles.flatMap((query) => (query.data ? [[query.data.id, query.data.name] as const] : [])));
  const invitationNames = new Map(
    invitations.flatMap((query) => (query.data ? [[query.data.id, query.data.email] as const] : [])),
  );
  const slugNames = new Map((roleList.data ?? []).map((role) => [role.slug, role.name] as const));

  return {
    canReadUsers: canUsers,
    user: (id: string) => userNames.get(id),
    target: (item: AuditItem): string | undefined => {
      if (!item.target_id) return undefined;
      if (item.target_type === 'user') return userNames.get(item.target_id);
      if (item.target_type === 'role') return roleNames.get(item.target_id);
      if (item.target_type === 'invitation') return invitationNames.get(item.target_id);
      return undefined;
    },
    /** A role slug from metadata by the role's name when roles can be read, otherwise the slug. */
    roleSlug: (slug: string) => slugNames.get(slug) ?? slug,
  };
}

export type AuditNames = ReturnType<typeof useAuditNames>;
