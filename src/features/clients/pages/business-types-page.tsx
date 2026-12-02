import { DBadge, DDataTable, DSelectFilter, type TableColumn } from '@digvation/ui';
import { AlertCircle, Archive, ArchiveRestore, MoreHorizontal, Pencil, Plus, Search, Tag } from 'lucide-react';
import { useState } from 'react';
import { useBusinessTypesCopy } from '../../../shared/copy/business-types-copy';
import { useClientsCopy } from '../../../shared/copy/clients-copy';
import { calendarDateOf, formatBusinessDate } from '../../../shared/format/date';
import { AppAction } from '../../../shared/ui/app-action';
import { AppMenu, AppMenuItem, AppMenuSeparator } from '../../../shared/ui/app-menu';
import { Page, PageHeader } from '../../../shared/ui/page';
import { closeAndRefocus } from '../../../shared/ui/row-actions-focus';
import { StateBlock } from '../../../shared/ui/state-block';
import { useListState } from '../../../shared/ui/use-list-state';
import { PERMISSIONS } from '../../auth/permissions';
import { usePermissions } from '../../auth/use-permissions';
import type { BusinessTypeListItem as BusinessType } from '../clients-api';
import { useBusinessTypes } from '../clients-queries';
import { AddBusinessTypeDialog, BusinessTypeStatusDialog, RenameBusinessTypeDialog } from '../components/business-type-dialogs';
import '../clients.css';
import './business-types-page.css';

const STATUSES = ['ACTIVE', 'ARCHIVED'] as const;
type Status = (typeof STATUSES)[number];

/** Business types master list (docs/design/09-business-types.html section A, 12-client-followups.html section C). */
export function BusinessTypesPage() {
  const copy = useBusinessTypesCopy();
  const clientsCopy = useClientsCopy();
  const list = useListState();
  const types = useBusinessTypes(list.query);
  const { can } = usePermissions();
  const canManage = can(PERMISSIONS.CLIENTS_MANAGE);
  const canLifecycle = can(PERMISSIONS.CLIENTS_LIFECYCLE_MANAGE);
  const [adding, setAdding] = useState(false);
  const [renaming, setRenaming] = useState<BusinessType | null>(null);
  const [toggling, setToggling] = useState<BusinessType | null>(null);

  const status = list.state.filters.status as Status | undefined;
  const filtered = Boolean(list.state.search.trim() || status);
  const page = types.data;
  // In CORE's order (name); the status filter separates active and archived (PO 2026-12-03).
  const rows = page?.items ?? [];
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
      key: 'brand_count',
      label: copy.columns.brands,
      align: 'right',
      render: (type) => (
        <span className={`business-types-num${dim(type)}`}>
          <span className="business-types-table-only">{type.brand_count}</span>
          {/* In the mobile card: "Dipakai {n} brand" (board T25). */}
          <span className="business-types-card-only">{copy.usedBy(type.brand_count)}</span>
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

  const clearFilters = () => {
    list.setSearch('');
    list.setFilter('status', 'ALL');
  };

  const empty =
    loadFailed ??
    (filtered ? (
      <StateBlock
        icon={<Search size={20} aria-hidden="true" />}
        title={copy.noMatch[0]}
        body={copy.noMatch[1]}
        action={
          <AppAction tone="secondary" onClick={clearFilters}>
            {copy.clearFilters}
          </AppAction>
        }
      />
    ) : undefined);

  // Nothing added yet (not a search without results): the T14 empty card.
  const neverAdded = types.isSuccess && !filtered && page?.pagination.total === 0;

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
      {neverAdded ? (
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
            searchable
            searchPlaceholder={copy.search}
            {...list.tableProps}
            filters={
              <DSelectFilter
                label={copy.statusLabel}
                options={[{ value: 'ALL', label: copy.all }, ...STATUSES.map((value) => ({ value, label: copy.status[value] }))]}
                value={status ?? 'ALL'}
                onChange={(value) => list.setFilter('status', value ? String(value) : 'ALL')}
              />
            }
            headerActions={
              page ? (
                <span className="business-types-meta">
                  {copy.count(page.pagination.total)}
                  {status ? clientsCopy.activeFilter(copy.statusLabel, copy.status[status]) : null}
                </span>
              ) : null
            }
            pagination={
              page && !types.isError
                ? { page: page.pagination.page, pageSize: page.pagination.limit, total: page.pagination.total }
                : undefined
            }
            actions={canManage || canLifecycle ? rowActions : undefined}
            emptyMessage={empty}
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
