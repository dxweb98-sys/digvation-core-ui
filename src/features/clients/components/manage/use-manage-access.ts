import { PERMISSIONS } from '../../../auth/permissions';
import { usePermissions } from '../../../auth/use-permissions';
import type { Client } from '../../clients-api';

/**
 * Who may manage a client's records (design 08, "Aturan umum"): adding and
 * editing need clients.manage, archive and reactivate need
 * clients.lifecycle.manage, and an ARCHIVED client offers neither.
 */
export function useManageAccess(client: Pick<Client, 'status'> | undefined) {
  const { can } = usePermissions();
  const writable = Boolean(client) && client?.status !== 'ARCHIVED';
  return {
    canManage: writable && can(PERMISSIONS.CLIENTS_MANAGE),
    canLifecycle: writable && can(PERMISSIONS.CLIENTS_LIFECYCLE_MANAGE),
  };
}
