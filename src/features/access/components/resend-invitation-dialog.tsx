import { DAlert, DDialog, useToast } from '@digvation/ui';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useId, useState } from 'react';
import { isApiError } from '../../../shared/api/api-error';
import { friendlyErrorMessage } from '../../../shared/api/error-messages';
import { useApiMutation } from '../../../shared/api/use-api-mutation';
import { useInvitationsCopy } from '../../../shared/copy/invitations-copy';
import { formatInstant } from '../../../shared/format/date';
import { AppAction } from '../../../shared/ui/app-action';
import { accessApi, type Invitation } from '../access-api';
import { accessKeys } from '../access-queries';

/**
 * Resend of a pending or expired invitation (design 11, B; core-v2 D37):
 * "alertdialog sm". A failed email or a 409 keeps the dialog open with its alert;
 * other errors close it with a toast, as revoke does;
 * a failed email leaves the invitation and its earlier link unchanged.
 */
export function ResendInvitationDialog({
  invitation,
  onClose,
}: {
  invitation: Invitation | null;
  onClose: () => void;
}) {
  const copy = useInvitationsCopy().resendDialog;
  const messageId = useId();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [alert, setAlert] = useState<[string, string] | null>(null);
  const [shown, setShown] = useState(invitation);
  if (invitation && invitation !== shown) {
    setShown(invitation);
    setAlert(null);
  }

  const resend = useApiMutation((target: Invitation) => accessApi.resendInvitation(target.id), {
    success: (result, target) => copy.done(target.email, formatInstant(result.expires_at)),
    invalidate: [accessKeys.all],
    toastErrors: false,
  });

  // DDialog renders role="dialog"; the design asks for an alertdialog (as the delete dialogs of design 08).
  const markAlertDialog = useCallback(
    (node: HTMLParagraphElement | null) => {
      const section = node?.closest('section[role]');
      section?.setAttribute('role', 'alertdialog');
      section?.setAttribute('aria-describedby', messageId);
    },
    [messageId],
  );

  function confirm() {
    if (!shown) return;
    setAlert(null);
    resend.mutate(shown, {
      onSuccess: () => onClose(),
      onError: (cause) => {
        const code = isApiError(cause) ? cause.code : undefined;
        const known = code ? copy.errors[code] : undefined;
        if (known) {
          // 503 delivery failure and the 409 codes: the dialog stays open with its alert.
          setAlert(known);
          return;
        }
        // Anything else (403, 404, …) as the revoke dialog: close, toast, reload the list.
        onClose();
        showToast({ title: friendlyErrorMessage(cause), variant: 'danger' });
        void queryClient.invalidateQueries({ queryKey: accessKeys.all });
      },
    });
  }

  return (
    <DDialog
      open={invitation !== null}
      onClose={() => !resend.isPending && onClose()}
      size="sm"
      overlayClassName="app-dialog-overlay"
      title={copy.title}
      footer={
        <div className="user-status-actions">
          <AppAction tone="secondary" onClick={onClose} disabled={resend.isPending}>
            {copy.cancel}
          </AppAction>
          <AppAction tone="primary" loading={resend.isPending} onClick={confirm}>
            {resend.isPending ? copy.busy : copy.confirm}
          </AppAction>
        </div>
      }
    >
      <div className="user-status-form">
        {alert ? (
          <DAlert variant="danger" title={alert[0]}>
            {alert[1] || null}
          </DAlert>
        ) : null}
        <p id={messageId} ref={markAlertDialog} className="user-status-body">
          {shown ? copy.message(shown.email) : ''}
        </p>
      </div>
    </DDialog>
  );
}
