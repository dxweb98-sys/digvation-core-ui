import { useState, type FormEvent, type ReactNode } from 'react';
import { AppTextarea } from '../../../../shared/ui/form-fields';
import { useManageCopy } from '../../../../shared/copy/manage-copy';
import { ManageDialog, type DialogAlert } from './manage-dialog';

const REASON_MAX = 500;

/**
 * Archive or reactivate with a reason (design 08, section E): the reason is
 * required, at most 500 characters, with a counter; archive uses the danger button.
 */
export function ReasonDialog({
  open,
  onClose,
  formId,
  title,
  subject,
  message,
  confirmLabel,
  danger,
  pending,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  formId: string;
  title: string;
  subject: ReactNode;
  message: ReactNode;
  confirmLabel: string;
  danger: boolean;
  pending: boolean;
  /** Resolves when saved; returns the alert to show when refused. */
  onConfirm: (reason: string) => Promise<DialogAlert>;
}) {
  const copy = useManageCopy();
  const [reason, setReason] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [alert, setAlert] = useState<DialogAlert>(null);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setReason('');
      setAttempted(false);
      setAlert(null);
    }
  }

  const error = attempted && !reason.trim() ? copy.reasonEmpty : undefined;
  const count = (
    <span aria-live="polite">
      {reason.length}/{REASON_MAX}
    </span>
  );

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    setAttempted(true);
    setAlert(null);
    if (!reason.trim()) {
      requestAnimationFrame(() => document.querySelector<HTMLTextAreaElement>(`#${formId} textarea`)?.focus());
      return;
    }
    setAlert(await onConfirm(reason.trim()));
  }

  return (
    <ManageDialog
      open={open}
      onClose={onClose}
      formId={formId}
      title={title}
      description={subject}
      alert={alert}
      submitLabel={confirmLabel}
      pendingLabel={copy.saving}
      cancelLabel={copy.cancel}
      pending={pending}
      danger={danger}
      onSubmit={submit}
    >
      <p className="clients-dialog-text">{message}</p>
      <AppTextarea
        clearable={false}
        label={copy.reason}
        hint={
          <span className="clients-hint-count">
            <span>{copy.reasonHint}</span>
            {count}
          </span>
        }
        // The counter stays while the error replaces the hint.
        error={
          error ? (
            <span className="clients-hint-count">
              <span>{error}</span>
              {count}
            </span>
          ) : undefined
        }
        rows={3}
        maxLength={REASON_MAX}
        value={reason}
        onChange={setReason}
      />
    </ManageDialog>
  );
}
