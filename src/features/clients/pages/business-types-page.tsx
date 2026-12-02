import { DBadge, DDataTable, type TableColumn } from '@digvation/ui';
import { AlertCircle, Archive, ArchiveRestore, MoreHorizontal, Pencil, Plus, Tag } from 'lucide-react';
import { useState } from 'react';
import { useBusinessTypesCopy } from '../../../shared/copy/business-types-copy';
import { useClientsCopy } from '../../../shared/copy/clients-copy';
import { calendarDateOf, formatBusinessDate } from '../../../shared/format/date';
import { AppAction } from '../../../shared/ui/app-action';
import { AppMenu, AppMenuItem, AppMenuSeparator } from '../../../shared/ui/app-menu';
import { Page, PageHeader } from '../../../shared/ui/page';
import { closeAndRefocus } from '../../../shared/ui/row-actions-focus';
import { StateBlock } from '../../../shared/ui/state-block';
import { PERMISSIONS } from '../../auth/permissions';
import { usePermissions } from '../../auth/use-permissions';
import type { BusinessType } from '../clients-api';
import { orderBusinessTypes } from '../client-rules';
import { useBusinessTypes } from '../clients-queries';
import { AddBusinessTypeDialog, BusinessTypeStatusDialog, RenameBusinessTypeDialog } from '../components/business-type-dialogs';
import '../clients.css';
import './business-types-page.css';

/** Business types master list (docs/design/09-business-types.html, section A). */
export function BusinessTypesPage() {
  const copy = useBusinessTypesCopy();
  const clientsCopy = useClientsCopy();
  const types = useBusinessTypes();
  const { can } = usePermissions();
  const canManage = can(PERMISSIONS.CLIENTS_MANAGE);
  const canLifecycle = can(PERMISSIONS.CLIENTS_LIFECYCLE_MANAGE);
  const [adding, setAdding] = useState(false);
  const [renaming, setRenaming] = useState<BusinessType | null>(null);
  const [toggling, setToggling] = useState<BusinessType | null>(null);

  // One request, no paging: GET /business-types answers at most 100 rows (core-v2 follow-up P8).
  const rows = orderBusinessTypes(types.data?.items ?? []);
  const archivedCount = rows.filter((type) => type.status !== 'ACTIVE').length;
  const dim = (type: BusinessType) => (type.status === 'ACTIVE' ? '' : ' business-types-dim');

  const columns: TableColumn<BusinessType>[] = [
    {
      key: 'name',
      label: copy.columns.name,
      render: (type) => (
        <span className={`business-types-identity${dim(type)}`}>
          <span className="business-types-name">{type.name}</span>
          <span className="business-types-code">{type.code}</span>
        </span>
      ),
    },
    {
      key: 'status',
      label: copy.columns.status,
      // In the mobile card DDataTable shows this second column under the name (board T17).
      render: (type) => (
        <span className={`business-types-cell-status${dim(type)}`}>
          <DBadge variant={type.status === 'ACTIVE' ? 'success' : 'default'}>{copy.status[type.status]}</DBadge>
        </span>
      ),
    },
    {
      key: 'updated_at',
      label: copy.columns.updated,
      render: (type) => (
        <span className={`business-types-muted business-types-cell-date${dim(type)}`}>
          {formatBusinessDate(calendarDateOf(type.updated_at))}
        </span>
      ),
    },
  ];

  const rowActions = (type: BusinessType) => (
    <AppMenu
      label={copy.actionsFor(type.name)}
      trigger={({ open, ref }) => (
        <button
          ref={ref}
          type="button"
          className="business-types-row-action"
          data-row-actions={type.id}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={copy.actionsFor(type.name)}
        >
          <MoreHorizontal size={16} aria-hidden="true" />
        </button>
      )}
    >
      {canManage ? (
        <AppMenuItem icon={<Pencil size={16} aria-hidden="true" />} onSelect={() => setRenaming(type)}>
          {copy.rename}
        </AppMenuItem>
      ) : null}
      {canManage && canLifecycle ? <AppMenuSeparator /> : null}
      {canLifecycle ? (
        <AppMenuItem
          danger={type.status === 'ACTIVE'}
          icon={type.status === 'ACTIVE' ? <Archive size={16} aria-hidden="true" /> : <ArchiveRestore size={16} aria-hidden="true" />}
          onSelect={() => setToggling(type)}
        >
          {type.status === 'ACTIVE' ? copy.archive : copy.reactivate}
        </AppMenuItem>
      ) : null}
    </AppMenu>
  );

  const loadFailed = types.isError ? (
    <StateBlock
      danger
      icon={<AlertCircle size={20} aria-hidden="true" />}
      title={clientsCopy.loadFailed[0]}
      body={clientsCopy.loadFailed[1]}
      action={
        <AppAction tone="secondary" loading={types.isFetching} onClick={() => void types.refetch()}>
          {clientsCopy.retry}
        </AppAction>
      }
    />
  ) : undefined;

  const empty = types.isSuccess && rows.length === 0;

  return (
    <Page>
      <PageHeader
        title={copy.title}
        description={copy.lead}
        actions={
          canManage ? (
            <AppAction icon={Plus} onClick={() => setAdding(true)}>
              {copy.add}
            </AppAction>
          ) : null
        }
      />
      {empty ? (
        <section className="app-state-card" aria-label={copy.title}>
          <StateBlock
            icon={<Tag size={20} aria-hidden="true" />}
            title={copy.emptyTitle}
            body={canManage ? copy.emptyCanAdd : copy.emptyReadOnly}
            action={null}
          />
        </section>
      ) : (
        <section className="business-types-table app-table-caps" aria-label={copy.title}>
          <DDataTable
            columns={columns}
            data={types.isError ? [] : rows}
            rowKey="id"
            loading={types.isPending}
            headerActions={
              types.data ? <span className="business-types-meta">{copy.count(rows.length, archivedCount)}</span> : null
            }
            actions={canManage || canLifecycle ? rowActions : undefined}
            emptyMessage={loadFailed}
          />
        </section>
      )}

      <AddBusinessTypeDialog open={adding} onClose={() => setAdding(false)} />
      <RenameBusinessTypeDialog
        type={renaming}
        onClose={() => closeAndRefocus(renaming?.id, () => setRenaming(null))}
      />
      <BusinessTypeStatusDialog
        type={toggling}
        onClose={() => closeAndRefocus(toggling?.id, () => setToggling(null))}
      />
    </Page>
  );
}
