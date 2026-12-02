import { DAlert } from '@digvation/ui';
import { useState, type FormEvent } from 'react';
import { useApiMutation } from '../../../../shared/api/use-api-mutation';
import { useFieldErrors } from '../../../../shared/forms/use-field-errors';
import { AppInput, AppSelect, AppTextarea, focusFirstInvalid } from '../../../../shared/ui/form-fields';
import { manageApi, type Business, type LegalEntity } from '../../clients-api';
import { clientKeys } from '../../clients-queries';
import { LEGAL_COUNTRIES, LEGAL_TIMEZONES, useManageCopy } from '../../../../shared/copy/manage-copy';
import { changedFields } from '../../manage-rules';
import { dialogAlert, fieldDetails } from './manage-errors';
import { ManageDialog, type DialogAlert } from './manage-dialog';
import { ReasonDialog } from './reason-dialog';

type Field = 'legal_name' | 'tax_identifier' | 'address' | 'country' | 'timezone' | 'notes';
const FIELDS: Field[] = ['legal_name', 'tax_identifier', 'address', 'country', 'timezone', 'notes'];

/**
 * Register the legal entity of a business (POST …/legal-entity) or edit it
 * (PATCH …/legal-entity), docs/design/08-manage.html section B.
 */
export function LegalEntityDialog({
  open,
  onClose,
  clientId,
  business,
}: {
  open: boolean;
  onClose: () => void;
  clientId: string;
  business: Business;
}) {
  const [opening, setOpening] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setOpening((value) => value + 1);
  }
  return <LegalEntityForm key={opening} open={open} onClose={onClose} clientId={clientId} business={business} />;
}

function LegalEntityForm({
  open,
  onClose,
  clientId,
  business,
}: {
  open: boolean;
  onClose: () => void;
  clientId: string;
  business: Business;
}) {
  const copy = useManageCopy();
  const text = copy.legal;
  const existing = business.legal_entity;
  const formId = existing ? 'legal-entity-edit-form' : 'legal-entity-register-form';
  const initial: Record<Field, string> = Object.fromEntries(
    FIELDS.map((key) => [key, (existing?.[key as keyof LegalEntity] as string | null | undefined) ?? '']),
  ) as Record<Field, string>;
  const [values, setValues] = useState(initial);
  const [server, setServer] = useState<Partial<Record<Field, string>>>({});
  const [alert, setAlert] = useState<DialogAlert>(null);

  const save = useApiMutation(
    (body: Partial<Record<Field, string>>) =>
      existing
        ? manageApi.updateLegalEntity(clientId, business.id, body)
        : manageApi.createLegalEntity(clientId, business.id, { ...body, legal_name: body.legal_name ?? '' }),
    { success: existing ? text.saved : text.registered, invalidate: [clientKeys.all], toastErrors: false, onSuccess: onClose },
  );

  const { field, allowSubmit } = useFieldErrors<Field>(formId, () =>
    values.legal_name.trim() ? {} : { legal_name: copy.required },
  );
  const fieldProps = (key: Field) => {
    const own = field(key);
    return { ...own, error: own.error ?? server[key] };
  };
  const set = (key: Field) => (value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setServer((current) => ({ ...current, [key]: undefined }));
  };

  const changes = existing ? changedFields(initial, values) : {};
  const changed = !existing || Object.keys(changes).length > 0;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (save.isPending || !changed) return;
    setServer({});
    setAlert(null);
    if (!allowSubmit()) return;
    const body = existing
      ? changes
      : Object.fromEntries(FIELDS.map((key) => [key, values[key].trim()]).filter(([, value]) => value));
    try {
      await save.mutateAsync(body);
    } catch (cause) {
      const mapped: Partial<Record<Field, string>> = {};
      for (const [name, detail] of fieldDetails(cause)) {
        if ((FIELDS as string[]).includes(name)) mapped[name as Field] ??= detail.message;
      }
      if (Object.keys(mapped).length) {
        setServer(mapped);
        focusFirstInvalid(formId);
      } else
        setAlert(
          dialogAlert(cause, copy, {
            LEGAL_ENTITY_IN_USE: text.inUse,
            LEGAL_ENTITY_ARCHIVED: text.archivedRefusal,
            LEGAL_ENTITY_INVALID_TRANSITION: copy.statusChanged,
          }),
        );
    }
  }

  return (
    <ManageDialog
      open={open}
      onClose={onClose}
      formId={formId}
      title={existing ? text.editTitle : text.registerTitle}
      description={text.description(business.alias)}
      alert={alert}
      submitLabel={existing ? copy.save : text.register}
      pendingLabel={copy.saving}
      cancelLabel={copy.cancel}
      pending={save.isPending}
      canSubmit={changed}
      onSubmit={submit}
    >
      <AppInput clearable={false} {...fieldProps('legal_name')} label={text.name} maxLength={254} value={values.legal_name} onChange={set('legal_name')} />
      <AppInput clearable={false} {...fieldProps('tax_identifier')} label={copy.optional(text.tax)} maxLength={64} value={values.tax_identifier} onChange={set('tax_identifier')} />
      <AppTextarea clearable={false} {...fieldProps('address')} label={copy.optional(text.address)} hint={text.addressHint} rows={2} maxLength={500} value={values.address} onChange={set('address')} />
      <div className="clients-form-pair">
        <AppSelect
          {...fieldProps('country')}
          label={copy.optional(text.country)}
          placeholder={text.countryPlaceholder}
          clearable
          options={LEGAL_COUNTRIES.map((value) => ({ value, label: text.countries[value] ?? value }))}
          value={values.country || null}
          onChange={(value) => set('country')(value ? String(value) : '')}
        />
        <AppSelect
          {...fieldProps('timezone')}
          label={copy.optional(text.timezone)}
          placeholder={text.timezonePlaceholder}
          clearable
          options={LEGAL_TIMEZONES.map((value) => ({ value, label: value }))}
          value={values.timezone || null}
          onChange={(value) => set('timezone')(value ? String(value) : '')}
        />
      </div>
      <AppTextarea clearable={false} {...fieldProps('notes')} label={copy.optional(copy.business.notes)} rows={2} maxLength={2000} value={values.notes} onChange={set('notes')} />
      <DAlert variant="info" title={text.next[0]}>
        {text.next[1]}
      </DAlert>
    </ManageDialog>
  );
}

/** Archive or reactivate a legal entity with a reason (PATCH …/legal-entity/status); archiving is allowed at any time (D36). */
export function LegalEntityStatusDialog({
  open,
  onClose,
  clientId,
  business,
}: {
  open: boolean;
  onClose: () => void;
  clientId: string;
  business: Business;
}) {
  const copy = useManageCopy();
  const text = copy.legal;
  const legal = business.legal_entity;
  const archiving = legal?.status !== 'ARCHIVED';
  const transition = useApiMutation(
    (reason: string) =>
      manageApi.transitionLegalEntity(clientId, business.id, { target_status: archiving ? 'ARCHIVED' : 'ACTIVE', reason }),
    { success: archiving ? text.archived : text.reactivated, invalidate: [clientKeys.all], toastErrors: false, onSuccess: onClose },
  );

  return (
    <ReasonDialog
      open={open}
      onClose={onClose}
      formId="legal-entity-status-form"
      title={archiving ? text.archiveTitle : text.reactivateTitle}
      subject={legal?.legal_name}
      message={archiving ? text.archiveMessage(business.alias) : text.reactivateMessage}
      confirmLabel={archiving ? text.archive : text.reactivate}
      danger={archiving}
      pending={transition.isPending}
      onConfirm={async (reason) => {
        try {
          await transition.mutateAsync(reason);
          return null;
        } catch (cause) {
          return dialogAlert(cause, copy, {
            LEGAL_ENTITY_INVALID_TRANSITION: copy.statusChanged,
            LEGAL_ENTITY_ARCHIVED: copy.statusChanged,
          });
        }
      }}
    />
  );
}
