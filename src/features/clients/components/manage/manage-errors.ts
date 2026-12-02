import { isApiError } from '../../../../shared/api/api-error';
import { friendlyErrorMessage } from '../../../../shared/api/error-messages';
import type { ManageCopy } from '../../../../shared/copy/manage-copy';
import type { DialogAlert } from './manage-dialog';

/** The dialog alert for a refusal no field owns: CLIENT_ARCHIVED by its design text, anything else by the shared message. */
export function dialogAlert(cause: unknown, copy: ManageCopy, known: Record<string, [string, string]> = {}): DialogAlert {
  if (isApiError(cause)) {
    const own = cause.code ? known[cause.code] : undefined;
    if (own) return own;
    if (cause.code === 'CLIENT_ARCHIVED') return copy.clientArchived;
  }
  return [friendlyErrorMessage(cause), ''];
}

/** The validation details of a 400, by CORE field name. */
export function fieldDetails(cause: unknown): Map<string, { reason: string; message: string }> {
  const details = new Map<string, { reason: string; message: string }>();
  if (isApiError(cause) && cause.status === 400) {
    for (const detail of cause.details) if (detail.field && !details.has(detail.field)) details.set(detail.field, detail);
  }
  return details;
}
