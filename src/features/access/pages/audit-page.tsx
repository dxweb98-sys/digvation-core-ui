import { DBadge, DDataTable, DSelectFilter, type TableColumn } from '@digvation/ui';
import { AlertCircle, ClipboardList, Info, Search } from 'lucide-react';
import { useState } from 'react';
import { AUDIT_EVENTS, AUDIT_TARGET_TYPES, useAuditCopy } from '../../../shared/copy/audit-copy';
import { formatInstant } from '../../../shared/format/date';
import { AppAction } from '../../../shared/ui/app-action';
import { Page, PageHeader } from '../../../shared/ui/page';
import { closeAndRefocus } from '../../../shared/ui/row-actions-focus';
import { StateBlock } from '../../../shared/ui/state-block';
import { useListState } from '../../../shared/ui/use-list-state';
import { useAuth } from '../../auth/use-auth';
import type { AuditItem } from '../access-api';
import { useAudit } from '../access-queries';
import { useAuditNames, type AuditNames } from '../audit-names';
import {
  AUDIT_RANGES,
  auditBadgeVariant,
  auditEventLabel,
  auditTargetTypeLabel,
  metaString,
  metaStrings,
  permissionChanges,
  rangeStart,
  roleChanges,
  type AuditRange,
} from '../audit-rules';
import { AuditActor, AuditDetailDialog, AuditTarget } from '../components/audit-detail-dialog';
import './audit-page.css';

type Filters = { event?: string; target?: string; range?: AuditRange; mine: boolean };
const NO_FILTERS: Filters = { mine: false };

/** The one-line summary of the Rincian column (docs/design/10-access-audit.html, section C). */
function summary(item: AuditItem, names: AuditNames, copy: ReturnType<typeof useAuditCopy>): string {
  const meta = item.metadata;
  const roles = (slugs: string[]) => (slugs.length ? slugs.map(names.roleSlug).join(', ') : copy.noRole);
  switch (item.event) {
    case 'USER_ROLES_UPDATED': {
      const change = roleChanges(meta);
      return `${roles(change.before)} → ${roles(change.after)}`;
    }
    case 'ROLE_PERMISSIONS_UPDATED': {
      const change = permissionChanges(meta);
      return change.recorded
        ? copy.permissionDiff(change.added.length, change.removed.length)
        : copy.permissionCount(change.after.length);
    }
    case 'ROLE_CREATED':
      return copy.permissionCount(metaStrings(meta, 'permission_slugs').length);
    case 'USER_DEACTIVATED':
    case 'USER_REACTIVATED':
      return metaString(meta, 'reason') ?? '—';
    case 'INVITATION_CREATED':
    case 'INVITATION_RESENT':
      return copy.validUntilSummary(formatInstant(metaString(meta, 'expires_at')));
    case 'INVITATION_REVOKED_DELIVERY_FAILURE':
      return copy.deliveryFailed;
    case 'SUPER_ADMIN_ASSIGNED': {
      const source = metaString(meta, 'source');
      return source === 'bootstrap' ? copy.bootstrap : (source ?? '—');
    }
    case 'AUTHORIZATION_CATALOG_SYNCED':
      return copy.syncSummary(metaStrings(meta, 'created_permissions').length, metaStrings(meta, 'created_roles').length);
    default:
      return '—';
  }
}

export function AuditPage() {
  const copy = useAuditCopy();
  const { user: me } = useAuth();
  const list = useListState({ limit: 50 });
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [open, setOpen] = useState<AuditItem | null>(null);
  const audit = useAudit({ ...list.query, search: undefined });
  const page = audit.data;
  const items = audit.isError ? [] : (page?.items ?? []);
  const names = useAuditNames(items);

  function apply(next: Filters) {
    setFilters(next);
    list.setFilter('event', next.event);
    list.setFilter('target_type', next.target);
    list.setFilter('from', next.range ? rangeStart(next.range) : undefined);
    list.setFilter('actor_user_id', next.mine ? me?.id : undefined);
  }
  const choose = (value: string | number | null) => (value && value !== 'ALL' ? String(value) : undefined);

  const columns: TableColumn<AuditItem>[] = [
    {
      key: 'created_at',
      label: copy.columns.time,
      render: (item) => <span className="audit-time">{formatInstant(item.created_at)}</span>,
    },
    {
      key: 'event',
      label: copy.columns.event,
      render: (item) => {
        const label = auditEventLabel(item.event, copy);
        return (
          <>
            <button
              type="button"
              className="audit-open"
              data-row-actions={item.id}
              aria-label={copy.open(label)}
              onClick={() => setOpen(item)}
            />
            <DBadge variant={auditBadgeVariant(item.event)} className="audit-badge">
              {label}
            </DBadge>
          </>
        );
      },
    },
    { key: 'actor_user_id', label: copy.columns.actor, render: (item) => <AuditActor item={item} names={names} copy={copy} /> },
    {
      key: 'target_id',
      label: copy.columns.target,
      render: (item) => (
        <span className="audit-target">
          <span className="audit-target-name">
            <AuditTarget item={item} names={names} copy={copy} />
          </span>
          <span className="audit-muted audit-small">{auditTargetTypeLabel(item.target_type, copy)}</span>
        </span>
      ),
    },
    {
      key: 'metadata',
      label: copy.columns.details,
      render: (item) => <span className="audit-summary">{summary(item, names, copy)}</span>,
    },
  ];

  const active: [string, string][] = [];
  if (filters.event) active.push([copy.filters.event, auditEventLabel(filters.event, copy)]);
  if (filters.target) active.push([copy.filters.target, auditTargetTypeLabel(filters.target, copy)]);
  if (filters.range) active.push([copy.filters.time, copy.ranges[filters.range]]);
  if (filters.mine) active.push([copy.filters.actor, copy.me]);

  const empty = audit.isError ? (
    <StateBlock
      danger
      icon={<AlertCircle size={20} aria-hidden="true" />}
      title={copy.loadFailed[0]}
      body={copy.loadFailed[1]}
      action={
        <AppAction tone="secondary" loading={audit.isFetching} onClick={() => void audit.refetch()}>
          {copy.retry}
        </AppAction>
      }
    />
  ) : active.length ? (
    <StateBlock
      icon={<Search size={20} aria-hidden="true" />}
      title={copy.noMatch[0]}
      body={copy.noMatch[1]}
      action={
        <AppAction tone="secondary" onClick={() => apply(NO_FILTERS)}>
          {copy.clearFilters}
        </AppAction>
      }
    />
  ) : (
    <StateBlock icon={<ClipboardList size={20} aria-hidden="true" />} title={copy.empty[0]} body={copy.empty[1]} action={null} />
  );

  return (
    <Page>
      <PageHeader title={copy.title} description={copy.lead} />
      {names.canReadUsers ? null : (
        <p className="audit-info">
          <Info size={16} aria-hidden="true" />
          {copy.noNames}
        </p>
      )}
      <section className="audit-table app-table-caps" aria-label={copy.title}>
        <DDataTable
          columns={columns}
          data={items}
          rowKey="id"
          loading={audit.isPending}
          onRowClick={(item) => setOpen(item)}
          filters={
            <>
              <DSelectFilter
                label={copy.filters.event}
                options={[{ value: 'ALL', label: copy.allEvents }, ...AUDIT_EVENTS.map((value) => ({ value, label: copy.events[value] }))]}
                value={filters.event ?? 'ALL'}
                onChange={(value) => apply({ ...filters, event: choose(value) })}
              />
              <DSelectFilter
                label={copy.filters.target}
                options={[
                  { value: 'ALL', label: copy.allTargets },
                  ...AUDIT_TARGET_TYPES.map((value) => ({ value, label: copy.targetTypes[value] })),
                ]}
                value={filters.target ?? 'ALL'}
                onChange={(value) => apply({ ...filters, target: choose(value) })}
              />
              <DSelectFilter
                label={copy.filters.time}
                options={[
                  { value: 'ALL', label: copy.ranges.all },
                  ...(Object.keys(AUDIT_RANGES) as AuditRange[]).map((value) => ({ value, label: copy.ranges[value] })),
                ]}
                value={filters.range ?? 'ALL'}
                onChange={(value) => apply({ ...filters, range: choose(value) as AuditRange | undefined })}
              />
              <DSelectFilter
                label={copy.filters.actor}
                options={[
                  { value: 'ALL', label: copy.allActors },
                  { value: 'ME', label: copy.me },
                ]}
                value={filters.mine ? 'ME' : 'ALL'}
                onChange={(value) => apply({ ...filters, mine: value === 'ME' })}
              />
            </>
          }
          headerActions={
            page && !audit.isError ? (
              <span className="audit-meta">
                {copy.count(page.pagination.total)}
                {active.map(([filter, value]) => ` · ${filter}: ${value}`).join('')}
              </span>
            ) : null
          }
          onPageChange={list.setPage}
          pagination={
            page && !audit.isError && page.pagination.total > 0
              ? { page: page.pagination.page, pageSize: page.pagination.limit, total: page.pagination.total }
              : undefined
          }
          emptyMessage={empty}
        />
      </section>
      <AuditDetailDialog item={open} names={names} onClose={() => closeAndRefocus(open?.id, () => setOpen(null))} />
    </Page>
  );
}
