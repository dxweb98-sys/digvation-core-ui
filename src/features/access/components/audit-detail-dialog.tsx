import { DDialog } from '@digvation/ui';
import type { ReactNode } from 'react';
import { useAuditCopy, type AuditCopy } from '../../../shared/copy/audit-copy';
import { useRolesCopy } from '../../../shared/copy/roles-copy';
import { formatInstant } from '../../../shared/format/date';
import { AppAction } from '../../../shared/ui/app-action';
import type { AuditItem } from '../access-api';
import type { AuditNames } from '../audit-names';
import { auditEventLabel, auditTargetTypeLabel, idHead, metaString, metaStrings, permissionChanges, roleChanges } from '../audit-rules';

/** The id head in mono with "…" (au.userShort). */
export function ShortId({ id, copy }: { id: string; copy: AuditCopy }) {
  return <span className="audit-mono">{copy.short(idHead(id))}</span>;
}

/** Actor name, its id head, or "Sistem" for an entry CORE wrote itself. */
export function AuditActor({ item, names, copy }: { item: AuditItem; names: AuditNames; copy: AuditCopy }) {
  if (!item.actor_user_id) return <span className="audit-muted">{copy.system}</span>;
  // The name at the time of the event (D49); older entries have none and keep the lookup.
  if (item.actor_label) return <>{item.actor_label}</>;
  return <>{names.user(item.actor_user_id) ?? <ShortId id={item.actor_user_id} copy={copy} />}</>;
}

export function AuditTarget({ item, names, copy }: { item: AuditItem; names: AuditNames; copy: AuditCopy }) {
  if (!item.target_id) return <span className="audit-muted">—</span>;
  if (item.target_label) return <>{item.target_label}</>;
  return <>{names.target(item) ?? <ShortId id={item.target_id} copy={copy} />}</>;
}

function Chips({ slugs, names, copy }: { slugs: string[]; names: AuditNames; copy: AuditCopy }) {
  if (slugs.length === 0) return <span className="audit-muted">{copy.noRole}</span>;
  return (
    <span className="audit-chips">
      {slugs.map((slug) => (
        <span key={slug} className="audit-chip">
          {names.roleSlug(slug)}
        </span>
      ))}
    </span>
  );
}

function PermissionList({ slugs, labels }: { slugs: string[]; labels: Partial<Record<string, string>> }) {
  return (
    <ul className="audit-perms">
      {slugs.map((slug) => (
        <li key={slug}>
          <span>{labels[slug] ?? slug}</span> <span className="audit-mono audit-muted">{slug}</span>
        </li>
      ))}
    </ul>
  );
}

type Row = [label: string, value: ReactNode];

/** Rows for one event (docs/design/10-access-audit.html, section D). */
function eventRows(item: AuditItem, names: AuditNames, copy: AuditCopy, labels: Partial<Record<string, string>>): Row[] {
  const meta = item.metadata;
  const rows = copy.rows;
  switch (item.event) {
    case 'USER_ROLES_UPDATED': {
      const change = roleChanges(meta);
      const result: Row[] = [
        [rows.before, <Chips slugs={change.before} names={names} copy={copy} />],
        [rows.after, <Chips slugs={change.after} names={names} copy={copy} />],
      ];
      if (change.added.length) result.push([rows.added, <Chips slugs={change.added} names={names} copy={copy} />]);
      if (change.removed.length) result.push([rows.removed, <Chips slugs={change.removed} names={names} copy={copy} />]);
      return result;
    }
    case 'ROLE_PERMISSIONS_UPDATED': {
      const change = permissionChanges(meta);
      const now = change.after;
      const result: Row[] = [];
      if (change.added.length) result.push([rows.added, <PermissionList slugs={change.added} labels={labels} />]);
      if (change.removed.length) result.push([rows.removed, <PermissionList slugs={change.removed} labels={labels} />]);
      result.push([
        rows.permissionsNow(now.length),
        now.length ? <PermissionList slugs={now} labels={labels} /> : <span className="audit-muted">—</span>,
      ]);
      if (!change.recorded) result.push([rows.note, copy.noPreviousPermissions]);
      return result;
    }
    case 'ROLE_CREATED': {
      const slugs = metaStrings(meta, 'permission_slugs');
      const label = item.event === 'ROLE_CREATED' ? rows.permissionsFirst(slugs.length) : rows.permissionsNow(slugs.length);
      return [[label, slugs.length ? <PermissionList slugs={slugs} labels={labels} /> : <span className="audit-muted">—</span>]];
    }
    case 'USER_DEACTIVATED':
    case 'USER_REACTIVATED':
      return [[rows.reason, metaString(meta, 'reason') ?? '—']];
    case 'INVITATION_CREATED':
    case 'INVITATION_RESENT':
      return [[rows.validUntil, formatInstant(metaString(meta, 'expires_at'))]];
    case 'INVITATION_ACCEPTED':
      return [[rows.note, copy.acceptedNote]];
    case 'INVITATION_REVOKED_DELIVERY_FAILURE':
      return [[rows.note, copy.deliveryNote]];
    case 'SUPER_ADMIN_ASSIGNED': {
      const source = metaString(meta, 'source');
      return [[rows.source, source === 'bootstrap' ? copy.bootstrap : (source ?? '—')]];
    }
    case 'AUTHORIZATION_CATALOG_SYNCED': {
      const list = (key: string) => metaStrings(meta, key);
      const result: Row[] = [
        [rows.createdPermissions, list('created_permissions').length ? <PermissionList slugs={list('created_permissions')} labels={labels} /> : '—'],
        [rows.createdRoles, list('created_roles').length ? <Chips slugs={list('created_roles')} names={names} copy={copy} /> : '—'],
        [rows.adminDefaults, list('admin_default_permissions').length ? <PermissionList slugs={list('admin_default_permissions')} labels={labels} /> : '—'],
      ];
      if (list('updated_roles').length) result.push([rows.updatedRoles, <Chips slugs={list('updated_roles')} names={names} copy={copy} />]);
      if (list('renamed_permissions').length) {
        result.push([rows.renamedPermissions, <PermissionList slugs={list('renamed_permissions')} labels={labels} />]);
      }
      return result;
    }
    default:
      return [];
  }
}

/** One audit entry's details: DDialog lg, a drawer on phones (board X09–X11, X17). */
export function AuditDetailDialog({ item, names, onClose }: { item: AuditItem | null; names: AuditNames; onClose: () => void }) {
  const copy = useAuditCopy();
  const labels = useRolesCopy().permissionLabels;
  return (
    <DDialog
      open={item !== null}
      onClose={onClose}
      size="lg"
      overlayClassName="app-dialog-overlay"
      className="audit-dialog"
      title={item ? auditEventLabel(item.event, copy) : undefined}
      description={item ? formatInstant(item.created_at) : undefined}
      footer={
        <div className="audit-dialog-actions">
          <AppAction tone="secondary" onClick={onClose}>
            {copy.close}
          </AppAction>
        </div>
      }
    >
      {item ? (
        <dl className="audit-dl">
          <div>
            <dt>{copy.rows.actor}</dt>
            <dd>
              <AuditActor item={item} names={names} copy={copy} />
              {item.actor_user_id ? null : <span className="audit-hint">{copy.systemHint}</span>}
            </dd>
          </div>
          <div>
            <dt>{copy.rows.target}</dt>
            <dd>
              <AuditTarget item={item} names={names} copy={copy} />{' '}
              <span className="audit-muted audit-small">· {auditTargetTypeLabel(item.target_type, copy)}</span>
            </dd>
          </div>
          {eventRows(item, names, copy, labels).map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
          <div>
            <dt>{copy.rows.entry}</dt>
            <dd>
              <ShortId id={item.id} copy={copy} />{' '}
              <span className="audit-muted audit-small">
                · <code className="audit-mono">{item.event}</code>
              </span>
            </dd>
          </div>
        </dl>
      ) : null}
    </DDialog>
  );
}
