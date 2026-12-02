import { DAlert } from '@digvation/ui';
import { useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { isApiError } from '../../../../shared/api/api-error';
import { useApiMutation } from '../../../../shared/api/use-api-mutation';
import { formatPhone, normalizePhoneInput } from '../../../../shared/format/phone';
import { useFieldErrors } from '../../../../shared/forms/use-field-errors';
import { AppInput, AppTextarea, focusFirstInvalid } from '../../../../shared/ui/form-fields';
import { manageApi, type Business } from '../../clients-api';
import { clientPaths } from '../../client-paths';
import { ALIAS, EMAIL } from '../../client-rules';
import { clientKeys } from '../../clients-queries';
import { changedFields } from '../../manage-rules';
import { useManageCopy } from '../../../../shared/copy/manage-copy';
import { DeleteDialog } from './delete-dialog';
import { dialogAlert, fieldDetails } from './manage-errors';
import { ManageDialog, type DialogAlert } from './manage-dialog';

type Field = 'alias' | 'address' | 'email' | 'phone' | 'notes';
const SERVER_FIELDS: Record<string, Field> = { alias: 'alias', address: 'address', email: 'email', phone: 'phone', notes: 'notes' };

/**
 * Add business (POST /clients/{id}/businesses) or edit its details (PATCH
 * …/businesses/{businessId}), docs/design/08-manage.html section A.
 */
export function BusinessDialog({
  open,
  onClose,
  clientId,
  clientName,
  business,
}: {
  open: boolean;
  onClose: () => void;
  clientId: string;
  clientName: string;
  /** Absent: add a business. */
  business?: Business;
}) {
  const [opening, setOpening] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setOpening((value) => value + 1);
  }
  return <BusinessForm key={opening} open={open} onClose={onClose} clientId={clientId} clientName={clientName} business={business} />;
}

function BusinessForm({
  open,
  onClose,
  clientId,
  clientName,
  business,
}: {
  open: boolean;
  onClose: () => void;
  clientId: string;
  clientName: string;
  business?: Business;
}) {
  const copy = useManageCopy();
  const text = copy.business;
  const navigate = useNavigate();
  const formId = business ? 'business-edit-form' : 'business-add-form';
  const initial = {
    address: business?.address ?? '',
    email: business?.email ?? '',
    phone: formatPhone(business?.phone),
    notes: business?.notes ?? '',
  };
  const [alias, setAlias] = useState('');
  const [values, setValues] = useState(initial);
  const [server, setServer] = useState<Partial<Record<Field, string>>>({});
  const [alert, setAlert] = useState<DialogAlert>(null);

  const create = useApiMutation((body: Parameters<typeof manageApi.createBusiness>[1]) => manageApi.createBusiness(clientId, body), {
    success: (_, body) => text.added(body.alias),
    invalidate: [clientKeys.all],
    toastErrors: false,
    onSuccess: (result) => {
      onClose();
      navigate(clientPaths.business(clientId, result.business_id));
    },
  });
  const update = useApiMutation(
    (body: Parameters<typeof manageApi.updateBusiness>[2]) => manageApi.updateBusiness(clientId, business!.id, body),
    { success: text.saved, invalidate: [clientKeys.all], toastErrors: false, onSuccess: onClose },
  );
  const pending = create.isPending || update.isPending;

  const { field, allowSubmit } = useFieldErrors<Field>(formId, () => {
    const problems: Partial<Record<Field, string>> = {};
    if (!business) {
      if (!alias.trim()) problems.alias = copy.required;
      else if (!ALIAS.test(alias.trim())) problems.alias = text.aliasInvalid;
    }
    if (values.email.trim() && !EMAIL.test(values.email.trim())) problems.email = copy.emailInvalid;
    if (values.phone.trim() && !normalizePhoneInput(values.phone)) problems.phone = copy.phoneInvalid;
    return problems;
  });
  const fieldProps = (key: Field) => {
    const own = field(key);
    return { ...own, error: own.error ?? server[key] };
  };
  const set = (key: Exclude<Field, 'alias'>) => (value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setServer((current) => ({ ...current, [key]: undefined }));
  };

  // A phone typed another way but stored the same is not a change.
  const comparable = { ...values, phone: normalizePhoneInput(values.phone) ? formatPhone(normalizePhoneInput(values.phone)) : values.phone };
  const changes = business ? changedFields(initial, comparable) : {};
  if (changes.phone !== undefined) changes.phone = values.phone.trim();
  const changed = !business || Object.keys(changes).length > 0;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending || !changed) return;
    setServer({});
    setAlert(null);
    if (!allowSubmit()) return;
    try {
      if (business) await update.mutateAsync(changes);
      else {
        const optional = Object.fromEntries(
          Object.entries(values)
            .map(([key, value]) => [key, value.trim()])
            .filter(([, value]) => value),
        );
        await create.mutateAsync({ alias: alias.trim(), ...optional });
      }
    } catch (cause) {
      const mapped: Partial<Record<Field, string>> = {};
      if (isApiError(cause, 'BUSINESS_ALIAS_CONFLICT')) mapped.alias = text.aliasTaken;
      for (const [name, detail] of fieldDetails(cause)) {
        const key = SERVER_FIELDS[name];
        if (key && !mapped[key]) mapped[key] = detail.reason === 'phone_format' ? copy.phoneInvalid : detail.message;
      }
      if (Object.keys(mapped).length) {
        setServer(mapped);
        focusFirstInvalid(formId);
      } else setAlert(dialogAlert(cause, copy));
    }
  }

  return (
    <ManageDialog
      open={open}
      onClose={onClose}
      formId={formId}
      title={business ? text.edit : text.add}
      description={business ? text.editDescription(business.alias) : text.addDescription(clientName)}
      alert={alert}
      submitLabel={business ? copy.save : text.add}
      pendingLabel={copy.saving}
      cancelLabel={copy.cancel}
      pending={pending}
      canSubmit={changed}
      onSubmit={submit}
    >
      {business ? null : (
        <AppInput
          clearable={false}
          {...fieldProps('alias')}
          label={text.alias}
          hint={text.aliasHint}
          containerClassName="clients-alias-input"
          autoCapitalize="characters"
          maxLength={20}
          value={alias}
          onChange={(value) => {
            setAlias(value.toUpperCase());
            setServer((current) => ({ ...current, alias: undefined }));
          }}
        />
      )}
      <DAlert variant="info" title={text.fallback[0]}>
        {text.fallback[1]}
      </DAlert>
      <AppTextarea clearable={false} {...fieldProps('address')} label={copy.optional(text.address)} rows={2} maxLength={500} value={values.address} onChange={set('address')} />
      <div className="clients-form-pair">
        <AppInput clearable={false} {...fieldProps('email')} label={copy.optional(text.email)} type="email" maxLength={254} value={values.email} onChange={set('email')} />
        <AppInput clearable={false} {...fieldProps('phone')} label={copy.optional(text.phone)} hint={copy.phoneHint} inputMode="tel" maxLength={40} value={values.phone} onChange={set('phone')} />
      </div>
      <AppTextarea clearable={false} {...fieldProps('notes')} label={copy.optional(text.notes)} rows={2} maxLength={2000} value={values.notes} onChange={set('notes')} />
    </ManageDialog>
  );
}

/** Delete an empty business (design 08, M06): DELETE …/businesses/{businessId}, then back to the client. */
export function DeleteBusinessDialog({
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
  const text = copy.business;
  const navigate = useNavigate();
  const remove = useApiMutation(() => manageApi.deleteBusiness(clientId, business.id), {
    success: text.deleted(business.alias),
    toastErrors: false,
  });
  const queryClient = useQueryClient();

  return (
    <DeleteDialog
      open={open}
      onClose={onClose}
      title={text.deleteTitle(business.alias)}
      message={text.deleteMessage}
      confirmLabel={text.delete}
      cancelLabel={copy.cancel}
      pending={remove.isPending}
      onConfirm={async () => {
        try {
          await remove.mutateAsync();
          // Leave the page first: the business is gone from the refetched detail.
          navigate(clientPaths.client(clientId), { replace: true });
          void queryClient.invalidateQueries({ queryKey: clientKeys.all });
          return null;
        } catch (cause) {
          return dialogAlert(cause, copy, { BUSINESS_NOT_EMPTY: text.notEmpty, CLIENT_LAST_BUSINESS: text.lastBusiness });
        }
      }}
    />
  );
}
