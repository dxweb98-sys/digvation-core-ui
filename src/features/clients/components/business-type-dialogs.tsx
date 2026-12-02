import { DAlert } from '@digvation/ui';
import { useState, type FormEvent } from 'react';
import { isApiError } from '../../../shared/api/api-error';
import { useApiMutation } from '../../../shared/api/use-api-mutation';
import { useBusinessTypesCopy } from '../../../shared/copy/business-types-copy';
import { useManageCopy } from '../../../shared/copy/manage-copy';
import { useFieldErrors } from '../../../shared/forms/use-field-errors';
import { AppInput, focusFirstInvalid } from '../../../shared/ui/form-fields';
import { businessTypesApi, type BusinessType } from '../clients-api';
import { businessTypeKeys, clientKeys } from '../clients-queries';
import { BUSINESS_TYPE_CODE } from '../client-rules';
import { dialogAlert, fieldDetails } from './manage/manage-errors';
import { ManageDialog, type DialogAlert } from './manage/manage-dialog';
import { ReasonDialog } from './manage/reason-dialog';

/** The DTO lengths (core-v2 business-type.dto.ts). */
const CODE_MAX = 64;
const NAME_MAX = 254;

/** Remounts the form on every opening, so it starts empty. */
function useOpening(open: boolean) {
  const [opening, setOpening] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setOpening((value) => value + 1);
  }
  return opening;
}

/** Add a business type (design 09, section B): POST /business-types {code, name}. */
export function AddBusinessTypeDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const opening = useOpening(open);
  return <AddForm key={opening} open={open} onClose={onClose} />;
}

type AddField = 'code' | 'name';

function AddForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const copy = useBusinessTypesCopy();
  const shared = useManageCopy();
  const formId = 'business-type-add-form';
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [server, setServer] = useState<Partial<Record<AddField, string>>>({});
  const [alert, setAlert] = useState<DialogAlert>(null);

  const create = useApiMutation(businessTypesApi.create, {
    success: (_, body) => copy.added(body.name),
    invalidate: [businessTypeKeys.all],
    toastErrors: false,
    onSuccess: onClose,
  });

  const { field, allowSubmit } = useFieldErrors<AddField>(formId, () => {
    const problems: Partial<Record<AddField, string>> = {};
    if (!code.trim()) problems.code = copy.required;
    else if (!BUSINESS_TYPE_CODE.test(code.trim())) problems.code = copy.codeInvalid;
    if (!name.trim()) problems.name = copy.required;
    return problems;
  });
  const fieldProps = (key: AddField) => {
    const own = field(key);
    return { ...own, error: own.error ?? server[key] };
  };

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (create.isPending) return;
    setServer({});
    setAlert(null);
    if (!allowSubmit()) return;
    try {
      await create.mutateAsync({ code: code.trim(), name: name.trim() });
    } catch (cause) {
      const mapped: Partial<Record<AddField, string>> = {};
      if (isApiError(cause, 'BUSINESS_TYPE_CODE_CONFLICT')) mapped.code = copy.codeTaken;
      for (const [key, detail] of fieldDetails(cause)) {
        if ((key === 'code' || key === 'name') && !mapped[key]) mapped[key] = key === 'code' ? copy.codeInvalid : detail.message;
      }
      if (Object.keys(mapped).length) {
        setServer(mapped);
        focusFirstInvalid(formId);
      } else setAlert(dialogAlert(cause, shared));
    }
  }

  return (
    <ManageDialog
      open={open}
      onClose={onClose}
      formId={formId}
      title={copy.addTitle}
      description={copy.addDescription}
      alert={alert}
      submitLabel={copy.addButton}
      pendingLabel={shared.saving}
      cancelLabel={shared.cancel}
      pending={create.isPending}
      onSubmit={submit}
    >
      <AppInput
        clearable={false}
        {...fieldProps('code')}
        label={copy.code}
        hint={copy.codeHint}
        placeholder={copy.codePlaceholder}
        containerClassName="business-types-code-input"
        autoCapitalize="characters"
        autoComplete="off"
        spellCheck={false}
        maxLength={CODE_MAX}
        value={code}
        onChange={(value) => {
          setCode(value.toUpperCase());
          setServer((current) => ({ ...current, code: undefined }));
        }}
      />
      <AppInput
        clearable={false}
        {...fieldProps('name')}
        label={copy.name}
        hint={copy.nameHint}
        placeholder={copy.namePlaceholder}
        maxLength={NAME_MAX}
        value={name}
        onChange={(value) => {
          setName(value);
          setServer((current) => ({ ...current, name: undefined }));
        }}
      />
    </ManageDialog>
  );
}

/** Rename (design 09, section C): PATCH /business-types/{id} {name}; also for archived types. */
export function RenameBusinessTypeDialog({ type, onClose }: { type: BusinessType | null; onClose: () => void }) {
  // Keeps the last type while the dialog closes, so its text does not jump.
  const [shown, setShown] = useState<BusinessType | null>(type);
  if (type && type !== shown) setShown(type);
  const opening = useOpening(type !== null);
  if (!shown) return null;
  return <RenameForm key={opening} open={type !== null} type={shown} onClose={onClose} />;
}

function RenameForm({ open, type, onClose }: { open: boolean; type: BusinessType; onClose: () => void }) {
  const copy = useBusinessTypesCopy();
  const shared = useManageCopy();
  const formId = 'business-type-rename-form';
  const [name, setName] = useState(type.name);
  const [server, setServer] = useState<string>();
  const [alert, setAlert] = useState<DialogAlert>(null);

  const rename = useApiMutation((body: { name: string }) => businessTypesApi.rename(type.id, body), {
    success: copy.saved,
    // Brand pages show the type's name: they refresh too.
    invalidate: [businessTypeKeys.all, clientKeys.all],
    toastErrors: false,
    onSuccess: onClose,
  });

  const { field, allowSubmit } = useFieldErrors<'name'>(formId, () => (name.trim() ? {} : { name: copy.required }));
  const own = field('name');
  const changed = name.trim() !== type.name;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (rename.isPending || !changed) return;
    setServer(undefined);
    setAlert(null);
    if (!allowSubmit()) return;
    try {
      await rename.mutateAsync({ name: name.trim() });
    } catch (cause) {
      const detail = fieldDetails(cause).get('name');
      if (detail) {
        setServer(detail.message);
        focusFirstInvalid(formId);
      } else setAlert(dialogAlert(cause, shared));
    }
  }

  return (
    <ManageDialog
      open={open}
      onClose={onClose}
      formId={formId}
      title={copy.renameTitle}
      description={copy.renameDescription(type.code)}
      alert={alert}
      submitLabel={shared.save}
      pendingLabel={shared.saving}
      cancelLabel={shared.cancel}
      pending={rename.isPending}
      canSubmit={changed}
      onSubmit={submit}
    >
      <AppInput
        clearable={false}
        {...own}
        error={own.error ?? server}
        label={copy.name}
        hint={copy.nameHint}
        placeholder={copy.namePlaceholder}
        maxLength={NAME_MAX}
        value={name}
        onChange={(value) => {
          setName(value);
          setServer(undefined);
        }}
      />
      <DAlert variant="info" title={copy.renameNote[0]}>
        {copy.renameNote[1]}
      </DAlert>
    </ManageDialog>
  );
}

/** Archive or reactivate (design 09, section D): PATCH /business-types/{id}/status {target_status, reason}. */
export function BusinessTypeStatusDialog({ type, onClose }: { type: BusinessType | null; onClose: () => void }) {
  const copy = useBusinessTypesCopy();
  const shared = useManageCopy();
  const [shown, setShown] = useState<BusinessType | null>(type);
  if (type && type !== shown) setShown(type);
  const archiving = shown?.status === 'ACTIVE';

  const transition = useApiMutation(
    (input: { type: BusinessType; reason: string }) =>
      businessTypesApi.transition(input.type.id, {
        target_status: input.type.status === 'ACTIVE' ? 'ARCHIVED' : 'ACTIVE',
        reason: input.reason,
      }),
    {
      success: (_, input) => (input.type.status === 'ACTIVE' ? copy.archived(input.type.name) : copy.reactivated(input.type.name)),
      invalidate: [businessTypeKeys.all],
      toastErrors: false,
      onSuccess: onClose,
    },
  );

  return (
    <ReasonDialog
      open={type !== null}
      onClose={onClose}
      formId="business-type-status-form"
      alertDialog
      title={shown ? (archiving ? copy.archiveTitle(shown.name) : copy.reactivateTitle(shown.name)) : ''}
      subject={<span className="business-types-code">{shown?.code}</span>}
      message={archiving ? copy.archiveBody : copy.reactivateBody}
      confirmLabel={archiving ? copy.archiveButton : copy.reactivateButton}
      danger={archiving}
      pending={transition.isPending}
      texts={{ reason: copy.reason, reasonHint: copy.reasonHint, reasonEmpty: copy.reasonEmpty, placeholder: copy.reasonPlaceholder }}
      onConfirm={async (reason) => {
        if (!shown) return null;
        try {
          await transition.mutateAsync({ type: shown, reason });
          return null;
        } catch (cause) {
          return dialogAlert(cause, shared, {
            BUSINESS_TYPE_IN_USE: copy.inUse,
            BUSINESS_TYPE_INVALID_TRANSITION: copy.statusChanged,
          });
        }
      }}
    />
  );
}
