import type { BadgeVariant } from '@digvation/ui';
import { AUDIT_EVENTS, type AuditCopy, type AuditEvent } from '../../shared/copy/audit-copy';
import type { AuditItem } from './access-api';

/** Time filter presets (docs/design/10-access-audit.html, section B); `from` only, never `to`. */
export const AUDIT_RANGES = { d1: 1, d7: 7, d30: 30 } as const;
export type AuditRange = keyof typeof AUDIT_RANGES;

export function isAuditEvent(value: string): value is AuditEvent {
  return (AUDIT_EVENTS as readonly string[]).includes(value);
}

const SUCCESS = new Set<string>(['ROLE_CREATED', 'ROLE_REACTIVATED', 'USER_REACTIVATED', 'INVITATION_CREATED', 'INVITATION_ACCEPTED']);
const WARNING = new Set<string>(['ROLE_DEACTIVATED', 'USER_DEACTIVATED', 'INVITATION_REVOKED', 'SUPER_ADMIN_ASSIGNED', 'SUPER_ADMIN_SEEDED']);

/** Badge tone: success for created/activated/accepted, warning for deactivated/revoked/Super Admin, danger for the delivery failure. */
export function auditBadgeVariant(event: string): BadgeVariant {
  if (event === 'INVITATION_REVOKED_DELIVERY_FAILURE') return 'danger';
  if (SUCCESS.has(event)) return 'success';
  if (WARNING.has(event)) return 'warning';
  return 'default';
}

/** The ISO `from` of a preset, counted back from `now`. */
export function rangeStart(range: AuditRange, now: Date = new Date()): string {
  return new Date(now.getTime() - AUDIT_RANGES[range] * 24 * 60 * 60 * 1000).toISOString();
}

/** The first 8 characters of an id; the caller adds "…" (au.userShort). */
export function idHead(id: string): string {
  return id.slice(0, 8);
}

type Metadata = AuditItem['metadata'];

export function metaStrings(metadata: Metadata, key: string): string[] {
  const value = metadata?.[key];
  return Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string') : [];
}

export function metaString(metadata: Metadata, key: string): string | undefined {
  const value = metadata?.[key];
  return typeof value === 'string' && value.trim() ? value : undefined;
}

/** Roles a USER_ROLES_UPDATED entry added and removed, in the order recorded. */
export function roleChanges(metadata: Metadata) {
  const before = metaStrings(metadata, 'previous_role_slugs');
  const after = metaStrings(metadata, 'role_slugs');
  return {
    before,
    after,
    added: after.filter((slug) => !before.includes(slug)),
    removed: before.filter((slug) => !after.includes(slug)),
  };
}

/**
 * Permissions a ROLE_PERMISSIONS_UPDATED entry added and removed (core-v2 D41).
 * `recorded` is false for entries written before previous_permission_slugs existed.
 */
export function permissionChanges(metadata: Metadata) {
  const after = metaStrings(metadata, 'permission_slugs');
  const recorded = Array.isArray(metadata?.previous_permission_slugs);
  const before = metaStrings(metadata, 'previous_permission_slugs');
  return {
    recorded,
    after,
    added: recorded ? after.filter((slug) => !before.includes(slug)) : [],
    removed: recorded ? before.filter((slug) => !after.includes(slug)) : [],
  };
}

/** Ids whose names a page needs, by kind, each once. */
export function auditNameIds(items: readonly AuditItem[]) {
  const users = new Set<string>();
  const roles = new Set<string>();
  const invitations = new Set<string>();
  for (const item of items) {
    // A row with a label (D49) needs no lookup for that side.
    if (item.actor_user_id && !item.actor_label) users.add(item.actor_user_id);
    if (!item.target_id || item.target_label) continue;
    if (item.target_type === 'user') users.add(item.target_id);
    else if (item.target_type === 'role') roles.add(item.target_id);
    else if (item.target_type === 'invitation') invitations.add(item.target_id);
  }
  return { users: [...users], roles: [...roles], invitations: [...invitations] };
}

/** The event label, or the raw code for an event this page does not know. */
export function auditEventLabel(event: string, copy: AuditCopy): string {
  return isAuditEvent(event) ? copy.events[event] : event;
}

export function auditTargetTypeLabel(type: string, copy: AuditCopy): string {
  return type in copy.targetTypes ? copy.targetTypes[type as keyof AuditCopy['targetTypes']] : type;
}
