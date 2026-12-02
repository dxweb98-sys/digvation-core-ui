import { DAlert } from '@digvation/ui';
import { useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { isApiError } from '../../../../shared/api/api-error';
import { useApiMutation } from '../../../../shared/api/use-api-mutation';
import type { Dto } from '../../../../shared/api/types';
import { useFieldErrors } from '../../../../shared/forms/use-field-errors';
import { AppInput, AppSelect, AppTextarea, focusFirstInvalid } from '../../../../shared/ui/form-fields';
import { manageApi, type BrandDetail, type Business } from '../../clients-api';
import { clientKeys, useActiveBusinessTypes } from '../../clients-queries';
import { useManageCopy } from '../../../../shared/copy/manage-copy';
import { HEX_COLOR, OTHER_TYPE, businessTypeBody, changedFields, placementChanges } from '../../manage-rules';
import { dialogAlert, fieldDetails } from './manage-errors';
import { ManageDialog, NameList, type DialogAlert } from './manage-dialog';
import { ReasonDialog } from './reason-dialog';

function ColorField({
  label,
  value,
  error,
  onChange,
  onBlur,
}: {
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
}) {
  const valid = HEX_COLOR.test(value.trim());
  return (
    <AppInput
      clearable={false}
      containerClassName="clients-color-input"
      label={label}
      error={error}
      placeholder="#1F2937"
      maxLength={7}
      autoCapitalize="characters"
      value={value}
      onBlur={onBlur}
      onChange={onChange}
      leftAdornment={
        <span
          className="clients-swatch-box"
          aria-hidden="true"
          style={valid ? { background: value.trim() } : undefined}
        />
      }
    />
  );
}

function BusinessTypeField({
  type,
  custom,
  typeError,
  customError,
  enabled,
  onType,
  onCustom,
}: {
  type: string;
  custom: string;
  typeError?: string;
  customError?: string;
  enabled: boolean;
  onType: (value: string) => void;
  onCustom: (value: string) => void;
}) {
  const copy = useManageCopy();
  const text = copy.brand;
  const types = useActiveBusinessTypes(enabled);
  return (
    <>
      <AppSelect
        clearable={false}
        label={text.type}
        placeholder={text.typePlaceholder}
        error={typeError}
        options={[
          ...(types.data ?? []).map((item) => ({ value: item.id, label: item.name })),
          { value: OTHER_TYPE, label: text.typeOther },
        ]}
        loading={types.isPending}
        value={type || null}
        onChange={(value) => onType(value ? String(value) : '')}
      />
      {type === OTHER_TYPE ? (
        <AppInput clearable={false} label={text.customType} error={customError} maxLength={254} value={custom} onChange={onCustom} />
      ) : null}
    </>
  );
}

type BrandField = 'name' | 'type' | 'custom' | 'website' | 'description' | 'primary_color' | 'secondary_color';
const SERVER_FIELDS: Record<string, BrandField> = {
  name: 'name',
  business_type_id: 'type',
  custom_business_type: 'custom',
  website: 'website',
  description: 'description',
  primary_color: 'primary_color',
  secondary_color: 'secondary_color',
};

/**
 * Add a brand to a business (POST /clients/{id}/brands, from the business
 * page) or edit it (PATCH …/brands/{brandId}, from the brand page),
 * docs/design/08-manage.html section C. The business type is not edited here.
 */
export function BrandDialog(props: {
  open: boolean;
  onClose: () => void;
  clientId: string;
  business: Pick<Business, 'id' | 'alias'>;
  brand?: BrandDetail;
}) {
  const [opening, setOpening] = useState(0);
  const [wasOpen, setWasOpen] = useState(props.open);
  if (props.open !== wasOpen) {
    setWasOpen(props.open);
    if (props.open) setOpening((value) => value + 1);
  }
  return <BrandForm key={opening} {...props} />;
}

function BrandForm({
  open,
  onClose,
  clientId,
  business,
  brand,
}: {
  open: boolean;
  onClose: () => void;
  clientId: string;
  business: Pick<Business, 'id' | 'alias'>;
  brand?: BrandDetail;
}) {
  const copy = useManageCopy();
  const text = copy.brand;
  const formId = brand ? 'brand-edit-form' : 'brand-add-form';
  const initial = {
    name: brand?.name ?? '',
    website: brand?.website ?? '',
    description: brand?.description ?? '',
    primary_color: brand?.primary_color ?? '',
    secondary_color: brand?.secondary_color ?? '',
  };
  const [values, setValues] = useState(initial);
  const [type, setType] = useState('');
  const [custom, setCustom] = useState('');
  const [server, setServer] = useState<Partial<Record<BrandField, string>>>({});
  const [alert, setAlert] = useState<DialogAlert>(null);

  const create = useApiMutation((body: Dto<'CreateBrandDto'>) => manageApi.createBrand(clientId, body), {
    success: (_, body) => text.added(body.name),
    invalidate: [clientKeys.all],
    toastErrors: false,
    onSuccess: onClose,
  });
  const update = useApiMutation((body: Dto<'UpdateBrandDto'>) => manageApi.updateBrand(clientId, brand!.id, body), {
    success: text.saved,
    invalidate: [clientKeys.all],
    toastErrors: false,
    onSuccess: onClose,
  });
  const pending = create.isPending || update.isPending;

  const { field, allowSubmit } = useFieldErrors<BrandField>(formId, () => {
    const problems: Partial<Record<BrandField, string>> = {};
    if (!values.name.trim()) problems.name = copy.required;
    if (!brand) {
      if (!type) problems.type = text.typeEmpty;
      else if (type === OTHER_TYPE && !custom.trim()) problems.custom = copy.required;
    }
    for (const key of ['primary_color', 'secondary_color'] as const) {
      if (values[key].trim() && !HEX_COLOR.test(values[key].trim())) problems[key] = text.colorInvalid;
    }
    return problems;
  });
  const fieldProps = (key: BrandField) => {
    const own = field(key);
    return { ...own, error: own.error ?? server[key] };
  };
  const set = (key: keyof typeof initial) => (value: string) => {
    setValues((current) => ({ ...current, [key]: key.endsWith('_color') ? value.toUpperCase() : value }));
    setServer((current) => ({ ...current, [key]: undefined }));
  };

  const changes = brand ? changedFields(initial, values) : {};
  const changed = !brand || Object.keys(changes).length > 0;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending || !changed) return;
    setServer({});
    setAlert(null);
    if (!allowSubmit()) return;
    try {
      if (brand) await update.mutateAsync(changes);
      else {
        const optional = Object.fromEntries(
          (['website', 'description', 'primary_color', 'secondary_color'] as const)
            .map((key) => [key, values[key].trim()])
            .filter(([, value]) => value),
        );
        await create.mutateAsync({
          name: values.name.trim(),
          business_id: business.id,
          ...businessTypeBody(type, custom),
          ...optional,
        });
      }
    } catch (cause) {
      const mapped: Partial<Record<BrandField, string>> = {};
      if (isApiError(cause, 'BRAND_NAME_CONFLICT')) mapped.name = text.nameTaken;
      for (const [name, detail] of fieldDetails(cause)) {
        const key = SERVER_FIELDS[name];
        if (key && !mapped[key]) mapped[key] = detail.message;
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
      size={brand ? 'md' : 'lg'}
      title={brand ? text.edit : text.add}
      description={brand ? text.editDescription(brand.code) : text.addDescription(business.alias)}
      alert={alert}
      submitLabel={brand ? copy.save : text.add}
      pendingLabel={copy.saving}
      cancelLabel={copy.cancel}
      pending={pending}
      canSubmit={changed}
      onSubmit={submit}
    >
      <AppInput clearable={false} {...fieldProps('name')} label={text.name} maxLength={254} value={values.name} onChange={set('name')} />
      {brand ? null : (
        <BusinessTypeField
          enabled={open}
          type={type}
          custom={custom}
          typeError={fieldProps('type').error}
          customError={fieldProps('custom').error}
          onType={(value) => {
            setType(value);
            setServer((current) => ({ ...current, type: undefined }));
          }}
          onCustom={(value) => {
            setCustom(value);
            setServer((current) => ({ ...current, custom: undefined }));
          }}
        />
      )}
      <AppInput clearable={false} {...fieldProps('website')} label={copy.optional(text.website)} maxLength={254} value={values.website} onChange={set('website')} />
      <AppTextarea clearable={false} {...fieldProps('description')} label={copy.optional(text.description)} rows={2} maxLength={2000} value={values.description} onChange={set('description')} />
      <div className="clients-form-pair">
        <ColorField label={copy.optional(text.primaryColor)} {...fieldProps('primary_color')} value={values.primary_color} onChange={set('primary_color')} />
        <ColorField label={copy.optional(text.secondaryColor)} {...fieldProps('secondary_color')} value={values.secondary_color} onChange={set('secondary_color')} />
      </div>
    </ManageDialog>
  );
}

type MoveBrandProps = {
  open: boolean;
  onClose: () => void;
  clientId: string;
  brand: BrandDetail;
  businesses: readonly Pick<Business, 'id' | 'alias'>[];
  /** The contacts of the brand's current business narrowed to this brand (D44). */
  narrowedContacts: readonly { name: string }[];
};

/**
 * Move a brand to another business of the client or change its business type
 * (PATCH …/brands/{brandId}/placement), sending only what changed (design 08,
 * M15). A move is refused while contacts are narrowed to the brand (design 12, M29–M31).
 */
export function MoveBrandDialog(props: MoveBrandProps) {
  const [opening, setOpening] = useState(0);
  const [wasOpen, setWasOpen] = useState(props.open);
  if (props.open !== wasOpen) {
    setWasOpen(props.open);
    if (props.open) setOpening((value) => value + 1);
  }
  return <MoveBrandForm key={opening} {...props} />;
}

function MoveBrandForm({ open, onClose, clientId, brand, businesses, narrowedContacts }: MoveBrandProps) {
  const copy = useManageCopy();
  const queryClient = useQueryClient();
  const text = copy.brand;
  const formId = 'brand-move-form';
  const [businessId, setBusinessId] = useState(brand.business_id);
  const [type, setType] = useState(brand.business_type?.id ?? (brand.custom_business_type ? OTHER_TYPE : ''));
  const [custom, setCustom] = useState(brand.custom_business_type ?? '');
  const [attempted, setAttempted] = useState(false);
  const [alert, setAlert] = useState<DialogAlert>(null);

  const move = useApiMutation((body: Dto<'MoveBrandDto'>) => manageApi.moveBrand(clientId, brand.id, body), {
    // mg.moved names the business the brand is in afterwards.
    success: (_, body) =>
      text.moved(businesses.find((item) => item.id === (body.business_id ?? brand.business_id))?.alias ?? brand.business.alias),
    invalidate: [clientKeys.all],
    toastErrors: false,
    onSuccess: onClose,
  });

  const body = placementChanges(brand, { businessId, type, custom });
  const changed = Object.keys(body).length > 0;
  // Moving to another business while contacts are narrowed to the brand is refused (D44);
  // changing only the business type is not.
  const moving = businessId !== brand.business_id;
  const blocked = moving && narrowedContacts.length > 0;
  const refusedNarrowed = alert?.[2] !== undefined;
  const typeError = attempted && !type ? text.typeEmpty : undefined;
  const customError = attempted && type === OTHER_TYPE && !custom.trim() ? copy.required : undefined;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (move.isPending || !changed || blocked) return;
    setAttempted(true);
    setAlert(null);
    if (!type || (type === OTHER_TYPE && !custom.trim())) {
      focusFirstInvalid(formId);
      return;
    }
    try {
      await move.mutateAsync(body);
    } catch (cause) {
      if (isApiError(cause) && cause.code === 'BRAND_CONTACTS_NARROWED') {
        const names = cause.details.flatMap((detail) => (detail.name ? [detail.name] : []));
        setAlert([text.narrowedTitle, text.narrowedBody(brand.business.alias), names]);
        // Refresh the business data so the contacts the page knows about are current.
        void queryClient.invalidateQueries({ queryKey: clientKeys.detail(clientId) });
        return;
      }
      setAlert(dialogAlert(cause, copy, { BRAND_INVALID_TRANSITION: copy.statusChanged }));
    }
  }

  return (
    <ManageDialog
      open={open}
      onClose={onClose}
      formId={formId}
      title={text.move}
      description={brand.name}
      alert={alert}
      submitLabel={copy.save}
      pendingLabel={copy.saving}
      cancelLabel={copy.cancel}
      pending={move.isPending}
      canSubmit={changed && !blocked && !(moving && refusedNarrowed)}
      onSubmit={submit}
    >
      <AppSelect
        clearable={false}
        label={text.moveBusiness}
        placeholder={text.moveBusinessPlaceholder}
        options={businesses.map((item) => ({ value: item.id, label: item.alias }))}
        value={businessId}
        onChange={(value) => {
          if (!value) return;
          setBusinessId(String(value));
          if (refusedNarrowed) setAlert(null);
        }}
      />
      <BusinessTypeField
        enabled={open}
        type={type}
        custom={custom}
        typeError={typeError}
        customError={customError}
        onType={setType}
        onCustom={setCustom}
      />
      {blocked && !refusedNarrowed ? (
        <DAlert variant="warning" title={text.narrowedTitle}>
          {text.narrowedBody(brand.business.alias)}
          <NameList names={narrowedContacts.map((contact) => contact.name)} />
        </DAlert>
      ) : (
        <DAlert variant="info" title={text.moveNote[0]}>
          {text.moveNote[1]}
        </DAlert>
      )}
    </ManageDialog>
  );
}

/** Archive or reactivate a brand with a reason (PATCH …/brands/{brandId}/status); the last brand may be archived (D32). */
export function BrandStatusDialog({
  open,
  onClose,
  clientId,
  brand,
}: {
  open: boolean;
  onClose: () => void;
  clientId: string;
  brand: BrandDetail;
}) {
  const copy = useManageCopy();
  const text = copy.brand;
  const archiving = brand.status !== 'ARCHIVED';
  const transition = useApiMutation(
    (reason: string) => manageApi.transitionBrand(clientId, brand.id, { target_status: archiving ? 'ARCHIVED' : 'ACTIVE', reason }),
    { success: archiving ? text.archived : text.reactivated, invalidate: [clientKeys.all], toastErrors: false, onSuccess: onClose },
  );
  return (
    <ReasonDialog
      open={open}
      onClose={onClose}
      formId="brand-status-form"
      title={archiving ? text.archive : text.reactivate}
      subject={brand.name}
      message={archiving ? text.archiveMessage : text.reactivateMessage}
      confirmLabel={archiving ? text.archiveConfirm : text.reactivateConfirm}
      danger={archiving}
      pending={transition.isPending}
      onConfirm={async (reason) => {
        try {
          await transition.mutateAsync(reason);
          return null;
        } catch (cause) {
          return dialogAlert(cause, copy, { BRAND_INVALID_TRANSITION: copy.statusChanged });
        }
      }}
    />
  );
}
