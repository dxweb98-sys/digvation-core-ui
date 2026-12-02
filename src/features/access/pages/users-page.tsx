import { DBadge, DDataTable, DSelectFilter, type TableColumn } from '@digvation/ui';
import { AlertCircle, MoreHorizontal, Plus, Search, Shield, UserCheck, UserX } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { calendarDateOf, formatBusinessDate } from '../../../shared/format/date';
import { AppAction } from '../../../shared/ui/app-action';
import { AppMenu, AppMenuItem, AppMenuSeparator } from '../../../shared/ui/app-menu';
import { Page, PageHeader } from '../../../shared/ui/page';
import { closeAndRefocus } from '../../../shared/ui/row-actions-focus';
import { StateBlock } from '../../../shared/ui/state-block';
import { useListState } from '../../../shared/ui/use-list-state';
import { PERMISSIONS } from '../../auth/permissions';
import { useAuth } from '../../auth/use-auth';
import { usePermissions } from '../../auth/use-permissions';
import { type User } from '../access-api';
import { usePendingInvitationCount, useRoles, useUsers } from '../access-queries';
import { ChangeRolesDialog } from '../components/change-roles-dialog';
import { InviteUserDialog } from '../components/invite-user-dialog';
import { UserStatusDialog } from '../components/user-status-dialog';
import { changeRolesBlock, deactivateBlock } from '../user-rules';
import { useUsersCopy } from '../../../shared/copy/users-copy';
import './users-page.css';

const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || '?';

export function UsersPage() {
  const copy = useUsersCopy();
  // "Lihat di Pengguna" on the invitations page opens this list searched by email.
  const [params] = useSearchParams();
  const list = useListState({ search: params.get('search') ?? '' });
  const users = useUsers(list.query);
  const { can, roles: myRoles, permissions: myPermissions } = usePermissions();
  const { user: me } = useAuth();
  const actor = { id: me?.id, roles: myRoles, permissions: myPermissions };
  const canInvite = can(PERMISSIONS.USERS_INVITE);
  const canManageRoles = can(PERMISSIONS.USERS_ROLES_MANAGE);
  const canLifecycle = can(PERMISSIONS.USERS_LIFECYCLE_MANAGE);
  const canReadRoles = can(PERMISSIONS.ROLES_READ);
  const roles = useRoles(canReadRoles);
  const pending = usePendingInvitationCount(canInvite);
  const [inviting, setInviting] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [statusTarget, setStatusTarget] = useState<User | null>(null);

  // The user payload carries role slugs; the operator sees the role name.
  const roleName = new Map((roles.data ?? []).map((role) => [role.slug, role.name]));

  const columns: TableColumn<User>[] = [
    {
      key: 'fullname',
      label: copy.columns.user,
      render: (user) => (
        <span className={`users-identity${user.is_active ? '' : ' users-dim'}`}>
          <span className="users-avatar" aria-hidden="true">
            {initials(user.fullname)}
          </span>
          <span className="users-two">
            <span className="users-name">
              {user.fullname}
              {user.id === me?.id ? <span className="users-you">{copy.you}</span> : null}
            </span>
            <span className="users-muted users-small">{user.email}</span>
          </span>
        </span>
      ),
    },
    { key: 'username', label: copy.columns.username, render: (user) => <span className="users-muted">{user.username}</span> },
    {
      key: 'roles',
      label: copy.columns.roles,
      render: (user) =>
        user.roles.length ? (
          <span className="users-roles">
            {user.roles.map((slug) => (
              <DBadge key={slug}>{roleName.get(slug) ?? slug}</DBadge>
            ))}
          </span>
        ) : (
          <span className="users-muted">{copy.noRole}</span>
        ),
    },
    {
      key: 'is_active',
      label: copy.columns.status,
      render: (user) => (
        <span className="users-two users-status">
          <DBadge variant={user.is_active ? 'success' : 'default'}>{user.is_active ? copy.active : copy.inactive}</DBadge>
          {user.email_verified_at ? null : <span className="users-muted users-small">{copy.emailUnverified}</span>}
        </span>
      ),
    },
    {
      key: 'created_at',
      label: copy.columns.created,
      render: (user) => <span className="users-muted">{formatBusinessDate(calendarDateOf(user.created_at))}</span>,
    },
  ];

  const rowActions = (user: User) => {
    const blocked = user.is_active ? deactivateBlock(user, actor, copy) : undefined;
    const rolesBlocked = changeRolesBlock(user, actor, roles.data ?? [], copy);
    return (
      <AppMenu
        label={copy.actionsFor(user.fullname)}
        trigger={({ open, ref }) => (
          <button
            ref={ref}
            type="button"
            className="users-row-action"
            data-row-actions={user.id}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-label={copy.actionsFor(user.fullname)}
          >
            <MoreHorizontal size={16} aria-hidden="true" />
          </button>
        )}
      >
        {canManageRoles ? (
          <AppMenuItem
            disabled={Boolean(rolesBlocked)}
            hint={rolesBlocked}
            icon={<Shield size={16} aria-hidden="true" />}
            onSelect={() => setEditing(user)}
          >
            {copy.changeRoles}
          </AppMenuItem>
        ) : null}
        {canManageRoles && canLifecycle ? <AppMenuSeparator /> : null}
        {canLifecycle ? (
          user.is_active ? (
            <AppMenuItem
              danger={!blocked}
              disabled={Boolean(blocked)}
              hint={blocked}
              icon={<UserX size={16} aria-hidden="true" />}
              onSelect={() => setStatusTarget(user)}
            >
              {copy.deactivate}
            </AppMenuItem>
          ) : (
            <AppMenuItem icon={<UserCheck size={16} aria-hidden="true" />} onSelect={() => setStatusTarget(user)}>
              {copy.reactivate}
            </AppMenuItem>
          )
        ) : null}
      </AppMenu>
    );
  };

  const page = users.data;
  // Spec D39: status (ACTIVE | INACTIVE) and role (one slug) filter the list with search.
  const status = list.state.filters.status as 'ACTIVE' | 'INACTIVE' | undefined;
  const role = list.state.filters.role as string | undefined;
  const statusLabel = (value: 'ACTIVE' | 'INACTIVE') => (value === 'ACTIVE' ? copy.active : copy.inactive);
  const filtered = Boolean(status || role);
  const searching = Boolean(list.state.search.trim()) || filtered;
  const clearFilters = () => {
    list.setSearch('');
    list.setFilter('status', 'ALL');
    list.setFilter('role', 'ALL');
  };
  const empty = users.isError ? (
    <StateBlock
      danger
      icon={<AlertCircle size={20} aria-hidden="true" />}
      title={copy.loadFailed[0]}
      body={copy.loadFailed[1]}
      action={
        <AppAction tone="secondary" loading={users.isFetching} onClick={() => void users.refetch()}>
          {copy.retry}
        </AppAction>
      }
    />
  ) : searching ? (
    <StateBlock
      icon={<Search size={20} aria-hidden="true" />}
      title={copy.noMatch[0]}
      body={copy.noMatch[1]}
      action={
        <AppAction tone="secondary" onClick={filtered ? clearFilters : () => list.setSearch('')}>
          {filtered ? copy.clearFilters : copy.clearSearch}
        </AppAction>
      }
    />
  ) : undefined;

  return (
    <Page>
      <PageHeader
        title={copy.title}
        description={copy.description}
        actions={
          canInvite ? (
            <AppAction icon={Plus} onClick={() => setInviting(true)}>
              {copy.invite}
            </AppAction>
          ) : null
        }
      />
      <section className="users-table app-table-caps" aria-label={copy.title}>
        <DDataTable
          columns={columns}
          data={users.isError ? [] : (page?.items ?? [])}
          rowKey="id"
          loading={users.isPending}
          searchable
          searchPlaceholder={copy.search}
          {...list.tableProps}
          filters={
            <>
              <DSelectFilter
                label={copy.statusFilter}
                options={[
                  { value: 'ALL', label: copy.allStatuses },
                  { value: 'ACTIVE', label: copy.active },
                  { value: 'INACTIVE', label: copy.inactive },
                ]}
                value={status ?? 'ALL'}
                onChange={(value) => list.setFilter('status', value ? String(value) : 'ALL')}
              />
              {canReadRoles ? (
                <DSelectFilter
                  label={copy.roleFilter}
                  options={[
                    { value: 'ALL', label: copy.allRoles },
                    ...(roles.data ?? []).map((item) => ({ value: item.slug, label: item.name })),
                  ]}
                  value={role ?? 'ALL'}
                  onChange={(value) => list.setFilter('role', value ? String(value) : 'ALL')}
                />
              ) : null}
            </>
          }
          headerActions={
            page ? (
              <span className="users-meta">
                {copy.total(page.pagination.total)}
                {status ? copy.activeFilter(copy.statusFilter, statusLabel(status)) : null}
                {role ? copy.activeFilter(copy.roleFilter, roleName.get(role) ?? role) : null}
                {canInvite && pending > 0 ? (
                  <>
                    {' · '}
                    <Link to="/invitations">{copy.pending(pending)}</Link>
                  </>
                ) : null}
              </span>
            ) : null
          }
          pagination={
            page && !users.isError
              ? { page: page.pagination.page, pageSize: page.pagination.limit, total: page.pagination.total }
              : undefined
          }
          actions={canManageRoles || canLifecycle ? rowActions : undefined}
          emptyMessage={empty}
        />
      </section>

      <InviteUserDialog open={inviting} onClose={() => setInviting(false)} />
      <UserStatusDialog user={statusTarget} onClose={() => closeAndRefocus(statusTarget?.id, () => setStatusTarget(null))} />
      <ChangeRolesDialog
        user={editing}
        actor={actor}
        onClose={() => closeAndRefocus(editing?.id, () => setEditing(null))}
      />
    </Page>
  );
}
