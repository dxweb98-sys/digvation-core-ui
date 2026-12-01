import { DAlert, DDialog } from '@digvation/ui';
import { useCallback, useId, useState } from 'react';
import { AppAction } from '../../../../shared/ui/app-action';
import type { DialogAlert } from './manage-dialog';

/**
 * A delete confirmation (design 08: "alertdialog sm"), with room for the
 * refusal alert. DDialog always renders role="dialog"; until the design
 * system offers an alertdialog option, the role is set on its section here.
 */
export function DeleteDialog({
  open,
  onClose,
  title,
  message,
  confirmLabel,
  cancelLabel,
  pending,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  pending: boolean;
  /** Resolves when deleted; returns the alert to show when refused. */
  onConfirm: () => Promise<DialogAlert>;
}) {
  const messageId = useId();
  const [alert, setAlert] = useState<DialogAlert>(null);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setAlert(null);
  }

  // Runs when the message mounts inside DDialog's section, which DDialog renders a frame after `open`.
  const markAlertDialog = useCallback(
    (node: HTMLParagraphElement | null) => {
      const section = node?.closest('section[role]');
      section?.setAttribute('role', 'alertdialog');
      section?.setAttribute('aria-describedby', messageId);
    },
    [messageId],
  );

  return (
    <DDialog
      open={open}
      onClose={() => !pending && onClose()}
      size="sm"
      overlayClassName="app-dialog-overlay"
      title={title}
      footer={
        <div className="clients-dialog-actions">
          <AppAction tone="secondary" onClick={onClose} disabled={pending}>
            {cancelLabel}
          </AppAction>
          <AppAction tone="danger" loading={pending} onClick={async () => setAlert(await onConfirm())}>
            {confirmLabel}
          </AppAction>
        </div>
      }
    >
      <div className="clients-form">
        {alert ? (
          <DAlert variant="danger" title={alert[0]}>
            {alert[1] || null}
          </DAlert>
        ) : null}
        <p id={messageId} ref={markAlertDialog} className="clients-dialog-text">
          {message}
        </p>
      </div>
    </DDialog>
  );
}
