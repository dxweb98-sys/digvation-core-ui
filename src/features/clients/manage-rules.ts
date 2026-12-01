import type { Dto } from '../../shared/api/types';
import type { BrandDetail } from './clients-api';

/** Rules shared by the client management dialogs (docs/design/08-manage.html, "Aturan umum"). */

/** A brand colour: #RRGGBB. */
export const HEX_COLOR = /^#[0-9A-Fa-f]{6}$/;

/**
 * The fields of an edit form that changed, for a PATCH that sends only those
 * (CORE refuses an empty PATCH). Values are compared trimmed; an emptied
 * optional field is sent as "" and CORE stores null (optionalText).
 */
export function changedFields<K extends string>(
  initial: Readonly<Record<K, string | null | undefined>>,
  current: Readonly<Record<K, string>>,
): Partial<Record<K, string>> {
  const changes: Partial<Record<K, string>> = {};
  for (const key of Object.keys(current) as K[]) {
    const next = current[key].trim();
    if (next !== (initial[key] ?? '').trim()) changes[key] = next;
  }
  return changes;
}

export interface ContactFlags {
  is_primary: boolean;
  is_billing: boolean;
  is_technical: boolean;
  is_pic: boolean;
}

export type ContactStep = 'details' | 'flags';

/**
 * The order an edited contact is saved in, through PATCH …/contacts/{id}
 * (details) and PATCH …/contacts/{id}/flags (roles), only those that changed.
 * Switching billing off sends the roles first, so an email can then be cleared;
 * otherwise the details go first, so a new email exists before is_billing.
 */
export function contactSaveOrder(input: {
  detailsChanged: boolean;
  flagsChanged: boolean;
  billingBefore: boolean;
  billingAfter: boolean;
}): ContactStep[] {
  const steps: ContactStep[] = [];
  const billingOff = input.billingBefore && !input.billingAfter;
  if (billingOff) {
    if (input.flagsChanged) steps.push('flags');
    if (input.detailsChanged) steps.push('details');
  } else {
    if (input.detailsChanged) steps.push('details');
    if (input.flagsChanged) steps.push('flags');
  }
  return steps;
}

/** A save step that failed after the steps before it were stored. */
export class ContactSaveError extends Error {
  constructor(
    readonly step: ContactStep,
    readonly saved: readonly ContactStep[],
    readonly cause: unknown,
  ) {
    super(`Saving the contact ${step} failed`);
  }
}

/** Runs the steps one after another; a failure names its step and what was already saved. */
export async function runContactSave(steps: readonly ContactStep[], run: (step: ContactStep) => Promise<unknown>) {
  const saved: ContactStep[] = [];
  for (const step of steps) {
    try {
      await run(step);
    } catch (cause) {
      throw new ContactSaveError(step, saved, cause);
    }
    saved.push(step);
  }
  return saved;
}

/** The "Lainnya…" option of the business type select: a custom label instead of a master value. */
export const OTHER_TYPE = '__other';

/** The business type a brand carries: exactly one of a master value or a custom label, never both (D25). */
export function businessTypeBody(type: string, custom: string) {
  return type === OTHER_TYPE ? { custom_business_type: custom.trim() } : { business_type_id: type };
}

/** The placement body of a brand move: only the keys that changed (design 08, M15). */
export function placementChanges(
  brand: Pick<BrandDetail, 'business_id' | 'business_type' | 'custom_business_type'>,
  next: { businessId: string; type: string; custom: string },
): Dto<'MoveBrandDto'> {
  const body: Dto<'MoveBrandDto'> = {};
  if (next.businessId !== brand.business_id) body.business_id = next.businessId;
  const typeChanged =
    next.type === OTHER_TYPE
      ? Boolean(brand.business_type) || next.custom.trim() !== (brand.custom_business_type ?? '')
      : next.type !== (brand.business_type?.id ?? '');
  if (typeChanged) Object.assign(body, businessTypeBody(next.type, next.custom));
  return body;
}
