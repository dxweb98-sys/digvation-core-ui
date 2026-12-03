import { DAlert, DDataTable, DSelectFilter, type TableColumn } from '@digvation/ui';
import { History, Search } from 'lucide-react';
import { useState } from 'react';
import { formatInstant } from '../../../shared/format/date';
import { useClientsCopy } from '../../../shared/copy/clients-copy';
import { AppAction } from '../../../shared/ui/app-action';
import { StateBlock } from '../../../shared/ui/state-block';
import type { LifecycleEvent, LifecycleResourceType } from '../clients-api';
import { useClientHistory } from '../clients-queries';
import { CardHeading, HistoryStatusPill, InfoCard } from './client-parts';

const LIMIT = 20;
const TYPES: LifecycleResourceType[] = ['client', 'brand', 'legal_entity'];

/** "Riwayat status" on the client page (docs/design/13-history-audit-labels.html, section A; D42). */
export function ClientHistory({ clientId }: { clientId: string }) {
  const copy = useClientsCopy();
  const text = copy.history;
  const [page, setPage] = useState(1);
  const [type, setType] = useState<LifecycleResourceType | undefined>();
  const history = useClientHistory(clientId, { page, limit: LIMIT, ...(type ? { resource_type: type } : {}) });
  const data = history.data;

  function choose(next: LifecycleResourceType | undefined) {
    setType(next);
    setPage(1);
  }

  const by = (event: LifecycleEvent) =>
    event.changed_by ? event.changed_by.fullname : <span className="clients-muted">{text.system(event.source)}</span>;
  const columns: TableColumn<LifecycleEvent>[] = [
    {
      key: 'created_at',
      label: text.columns.when,
      render: (event) => (
        <>
          <span className="clients-muted history-time history-table-only">{formatInstant(event.created_at)}</span>
          <span className="history-card-only">{event.resource_label ?? '—'}</span>
        </>
      ),
    },
    {
      key: 'resource_label',
      label: text.columns.item,
      render: (event) => (
        <span className="clients-two">
          <span className="history-table-only">{event.resource_label ?? '—'}</span>
          <span className="clients-muted clients-small">{text.types[event.resource_type] ?? event.resource_type}</span>
        </span>
      ),
    },
    {
      key: 'next_status',
      label: text.columns.change,
      render: (event) => {
        const from = event.previous_status ? (copy.status[event.previous_status as keyof typeof copy.status] ?? event.previous_status) : text.created;
        const to = copy.status[event.next_status as keyof typeof copy.status] ?? event.next_status;
        return (
          <span className="history-change">
            <span className="visually-hidden">{`${from} → ${to}`}</span>
            <span className="history-change-visual" aria-hidden="true">
              {event.previous_status ? (
                <HistoryStatusPill status={event.previous_status} />
              ) : (
                <span className="clients-muted clients-small">{text.created}</span>
              )}
              <span className="clients-muted">→</span>
              <HistoryStatusPill status={event.next_status} />
            </span>
          </span>
        );
      },
    },
    { key: 'reason', label: text.columns.reason, render: (event) => <span className="history-reason">{event.reason}</span> },
    {
      key: 'changed_by',
      label: text.columns.by,
      render: (event) => (
        <>
          {by(event)}
          <span className="history-card-only clients-muted"> · {formatInstant(event.created_at)}</span>
        </>
      ),
    },
  ];

  let body;
  if (history.isError) {
    body = (
      <InfoCard>
        <div className="history-pad">
          <DAlert variant="danger" title={text.failed[0]}>
            {text.failed[1]}
          </DAlert>
        </div>
      </InfoCard>
    );
  } else if (data && data.pagination.total === 0 && !type) {
    body = (
      <InfoCard>
        <StateBlock icon={<History size={20} aria-hidden="true" />} title={text.empty[0]} body={text.empty[1]} action={null} />
      </InfoCard>
    );
  } else {
    body = (
      <div className="clients-history-table app-table-caps">
        <DDataTable
          columns={columns}
          data={data?.items ?? []}
          rowKey="id"
          loading={history.isPending}
          filters={
            <DSelectFilter
              label={text.type}
              options={[{ value: 'ALL', label: text.allTypes }, ...TYPES.map((value) => ({ value, label: text.types[value] }))]}
              value={type ?? 'ALL'}
              onChange={(value) => choose(value && value !== 'ALL' ? (value as LifecycleResourceType) : undefined)}
            />
          }
          headerActions={
            data ? (
              <span className="history-meta">
                {text.count(data.pagination.total)}
                {type ? ` · ${text.type}: ${text.types[type]}` : ''}
              </span>
            ) : null
          }
          onPageChange={setPage}
          pagination={
            data && data.pagination.total > 0
              ? { page: data.pagination.page, pageSize: data.pagination.limit, total: data.pagination.total }
              : undefined
          }
          emptyMessage={
            <StateBlock
              icon={<Search size={20} aria-hidden="true" />}
              title={text.noMatch[0]}
              body={text.noMatch[1]}
              action={
                <AppAction tone="secondary" onClick={() => choose(undefined)}>
                  {text.clear}
                </AppAction>
              }
            />
          }
        />
      </div>
    );
  }

  return (
    <section className="clients-history" aria-label={text.title}>
      <CardHeading title={text.title} />
      {body}
    </section>
  );
}
