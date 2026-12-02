import { useCallback, useId, useState, type FormEvent, type ReactNode } from 'react';
import { AppTextarea } from '../../../../shared/ui/form-fields';
import { useManageCopy } from '../../../../shared/copy/manage-copy';
import { ManageDialog, type DialogAlert } from './manage-dialog';

const REASON_MAX = 500;

/** Texts a screen with its own copy table gives instead of design 08's. */
export interface ReasonTexts {
  reason: string;
  reasonHint: string;
  reasonEmpty: string;
  placeholder?: string;
}

/**
 * Archive or reactivate with a reason (design 08, section E): the reason is
 * required, at most 500 characters, with a counter; archive uses the danger button.
 * `alertDialog` gives the "alertdialog sm" form of design 09 (section D).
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
  texts,
  alertDialog = false,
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
  texts?: ReasonTexts;
  alertDialog?: boolean;
}) {
  const copy = useManageCopy();
  const text: ReasonTexts = texts ?? { reason: copy.reason, reasonHint: copy.reasonHint, reasonEmpty: copy.reasonEmpty };
  const messageId = useId();
  // DDialog always renders role="dialog"; as in DeleteDialog, the role is set on its section.
  const markAlertDialog = useCallback(
    (node: HTMLParagraphElement | null) => {
      if (!alertDialog) return;
      const section = node?.closest('section[role]');
      section?.setAttribute('role', 'alertdialog');
      section?.setAttribute('aria-describedby', messageId);
    },
    [alertDialog, messageId],
  );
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

  const error = attempted && !reason.trim() ? text.reasonEmpty : undefined;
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
      size={alertDialog ? 'sm' : 'md'}
      onSubmit={submit}
    >
      <p id={messageId} ref={markAlertDialog} className="clients-dialog-text">
        {message}
      </p>
      <AppTextarea
        clearable={false}
        label={text.reason}
        placeholder={text.placeholder}
        hint={
          <span className="clients-hint-count">
            <span>{text.reasonHint}</span>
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
