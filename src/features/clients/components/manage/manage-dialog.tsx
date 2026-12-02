import { DAlert, DDialog } from '@digvation/ui';
import { useEffect, useRef, type FormEvent, type ReactNode } from 'react';
import { AppAction } from '../../../../shared/ui/app-action';

/** Title, body, and an optional list of names under the body (BRAND_CONTACTS_NARROWED). */
export type DialogAlert = [string, string] | [string, string, readonly string[]] | null;

/**
 * The layout every management dialog shares (docs/design/08-manage.html,
 * "Aturan umum"): DDialog (a drawer below 640px), a danger alert above the
 * fields, Batal and the action in the footer. The first field takes focus on
 * open; DDialog returns focus to the trigger on close.
 */
export function ManageDialog({
  open,
  onClose,
  formId,
  title,
  description,
  size = 'md',
  alert,
  submitLabel,
  pendingLabel,
  cancelLabel,
  pending,
  canSubmit = true,
  danger = false,
  onSubmit,
  children,
}: {
  open: boolean;
  onClose: () => void;
  formId: string;
  title: string;
  description?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  alert: DialogAlert;
  submitLabel: string;
  pendingLabel: string;
  cancelLabel: string;
  pending: boolean;
  canSubmit?: boolean;
  danger?: boolean;
  onSubmit: (event: FormEvent) => void;
  children: ReactNode;
}) {
  useFocusFirstField(formId, open);
  return (
    <DDialog
      open={open}
      onClose={() => !pending && onClose()}
      size={size}
      overlayClassName="app-dialog-overlay"
      title={title}
      description={description}
      footer={
        <div className="clients-dialog-actions">
          <AppAction tone="secondary" onClick={onClose} disabled={pending}>
            {cancelLabel}
          </AppAction>
          <AppAction type="submit" form={formId} tone={danger ? 'danger' : 'primary'} disabled={!canSubmit} loading={pending}>
            {pending ? pendingLabel : submitLabel}
          </AppAction>
        </div>
      }
    >
      <form id={formId} className="clients-form" noValidate onSubmit={onSubmit}>
        {alert ? (
          <DAlert variant="danger" title={alert[0]}>
            {alert[1] || null}
            {alert[2]?.length ? <NameList names={alert[2]} /> : null}
          </DAlert>
        ) : null}
        {children}
      </form>
    </DDialog>
  );
}

/** The names an alert is about, as a real list (design 12, M29 and M31). */
export function NameList({ names }: { names: readonly string[] }) {
  return (
    <ul className="clients-alert-list">
      {names.map((name, index) => (
        <li key={`${index}-${name}`}>{name}</li>
      ))}
    </ul>
  );
}

/** Moves focus to the first field of a form when its dialog opens. */
function useFocusFirstField(formId: string, open: boolean) {
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open && !wasOpen.current) {
      const frame = requestAnimationFrame(() =>
        document
          .getElementById(formId)
          ?.querySelector<HTMLElement>('input:not([type="hidden"]):not(:disabled), textarea, [data-ds-component="select"] button')
          ?.focus(),
      );
      wasOpen.current = true;
      return () => cancelAnimationFrame(frame);
    }
    if (!open) wasOpen.current = false;
  }, [formId, open]);
}
