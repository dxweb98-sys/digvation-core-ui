import { useQueryClient } from '@tanstack/react-query';
import { Check, Lock, Mail, Server, User, Users, type LucideIcon } from 'lucide-react';
import { useId, useState, type FormEvent } from 'react';
import { isApiError } from '../../../../shared/api/api-error';
import { useApiMutation } from '../../../../shared/api/use-api-mutation';
import { useToast } from '@digvation/ui';
import { formatPhone, normalizePhoneInput } from '../../../../shared/format/phone';
import { useFieldErrors } from '../../../../shared/forms/use-field-errors';
import { AppInput, AppSelect, focusFirstInvalid } from '../../../../shared/ui/form-fields';
import { manageApi, type Business, type Contact } from '../../clients-api';
import { EMAIL, type ContactFlag } from '../../client-rules';
import { clientKeys } from '../../clients-queries';
import { useManageCopy } from '../../../../shared/copy/manage-copy';
import { ContactSaveError, changedFields, contactSaveOrder, runContactSave, type ContactFlags } from '../../manage-rules';
import { DeleteDialog } from './delete-dialog';
import { dialogAlert, fieldDetails } from './manage-errors';
import { ManageDialog, type DialogAlert } from './manage-dialog';

type Field = 'name' | 'position' | 'email' | 'phone' | 'brand';
const ALL_BRANDS = '__all';
const FLAG_KEYS: Record<ContactFlag, keyof ContactFlags> = {
  primary: 'is_primary',
  billing: 'is_billing',
  technical: 'is_technical',
  pic: 'is_pic',
};
const FLAG_ICONS: Record<ContactFlag, LucideIcon> = { primary: User, billing: Mail, technical: Server, pic: Users };
const FLAGS: ContactFlag[] = ['primary', 'billing', 'technical', 'pic'];

/**
 * The four contact roles as choice cards (design 08, section D): real
 * checkboxes in a labelled group, so Tab reaches each and Space toggles it.
 */
export function RoleCards({
  flags,
  lockedPrimary,
  lockedText,
  onChange,
}: {
  flags: ContactFlags;
  /** The primary card is checked and cannot be changed. */
  lockedPrimary: boolean;
  lockedText?: string;
  onChange: (flags: ContactFlags) => void;
}) {
  const copy = useManageCopy();
  const text = copy.contact;
  const headingId = useId();
  const hintId = useId();
  return (
    <div className="clients-form-section" role="group" aria-labelledby={headingId} aria-describedby={hintId}>
      <h3 id={headingId}>{text.roles}</h3>
      <p id={hintId} className="clients-muted clients-small clients-section-hint">
        {text.rolesHint}
      </p>
      <div className="clients-roles">
        {FLAGS.map((flag) => {
          const key = FLAG_KEYS[flag];
          const locked = flag === 'primary' && lockedPrimary;
          const checked = locked || flags[key];
          const [title, line] = text.roleCards[flag];
          const Icon = FLAG_ICONS[flag];
          const lineId = `${headingId}-${flag}`;
          return (
            <label
              key={flag}
              className={`clients-role${checked ? ' clients-role-on' : ''}${locked ? ' clients-role-locked' : ''}`}
            >
              <input
                type="checkbox"
                className="visually-hidden"
                checked={checked}
                disabled={locked}
                aria-describedby={lineId}
                onChange={(event) => onChange({ ...flags, [key]: event.target.checked })}
              />
              <span className="clients-role-icon" aria-hidden="true">
                <Icon size={16} />
              </span>
              <span className="clients-role-text">
                <b>{title}</b>
                <span id={lineId}>{locked && lockedText ? lockedText : line}</span>
              </span>
              <span className="clients-role-check" aria-hidden="true">
                {locked ? <Lock size={14} /> : checked ? <Check size={14} /> : null}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}

const flagsOf = (contact?: Contact): ContactFlags => ({
  is_primary: contact?.is_primary ?? false,
  is_billing: contact?.is_billing ?? false,
  is_technical: contact?.is_technical ?? false,
  is_pic: contact?.is_pic ?? false,
});

/**
 * Add a contact to a business (POST …/contacts) or edit it through PATCH
 * …/contacts/{id} and PATCH …/contacts/{id}/flags (design 08, section D).
 */
export function ContactDialog(props: {
  open: boolean;
  onClose: () => void;
  clientId: string;
  business: Business;
  contact?: Contact;
}) {
  const [opening, setOpening] = useState(0);
  const [wasOpen, setWasOpen] = useState(props.open);
  if (props.open !== wasOpen) {
    setWasOpen(props.open);
    if (props.open) setOpening((value) => value + 1);
  }
  return <ContactForm key={opening} {...props} />;
}

function ContactForm({
  open,
  onClose,
  clientId,
  business,
  contact,
}: {
  open: boolean;
  onClose: () => void;
  clientId: string;
  business: Business;
  contact?: Contact;
}) {
  const copy = useManageCopy();
  const text = copy.contact;
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const formId = contact ? 'contact-edit-form' : 'contact-add-form';
  const initial = {
    name: contact?.name ?? '',
    position: contact?.position ?? '',
    email: contact?.email ?? '',
    phone: formatPhone(contact?.phone),
  };
  const initialBrand = contact?.brand_id ?? ALL_BRANDS;
  const [values, setValues] = useState(initial);
  const [brand, setBrand] = useState(initialBrand);
  const [flags, setFlags] = useState<ContactFlags>(flagsOf(contact));
  const [server, setServer] = useState<Partial<Record<Field, string>>>({});
  const [alert, setAlert] = useState<DialogAlert>(null);
  const [pending, setPending] = useState(false);

  // The first contact of a business becomes its primary (D23); the current primary is moved only by promoting another.
  const firstContact = !contact && business.contacts.length === 0;
  const lockedPrimary = firstContact || Boolean(contact?.is_primary);
  const lockedText = firstContact ? text.firstPrimary : contact?.is_primary ? text.alreadyPrimary : undefined;
  const effectiveFlags = { ...flags, is_primary: lockedPrimary || flags.is_primary };

  const create = useApiMutation(
    (body: Parameters<typeof manageApi.createContact>[2]) => manageApi.createContact(clientId, business.id, body),
    { success: text.added, invalidate: [clientKeys.all], toastErrors: false, onSuccess: onClose },
  );

  const { field, allowSubmit } = useFieldErrors<Field>(formId, () => {
    const problems: Partial<Record<Field, string>> = {};
    if (!values.name.trim()) problems.name = copy.required;
    if (effectiveFlags.is_billing && !values.email.trim()) problems.email = text.emailRequired;
    else if (values.email.trim() && !EMAIL.test(values.email.trim())) problems.email = copy.emailInvalid;
    if (values.phone.trim() && !normalizePhoneInput(values.phone)) problems.phone = copy.phoneInvalid;
    return problems;
  });
  const fieldProps = (key: Field) => {
    const own = field(key);
    return { ...own, error: own.error ?? server[key] };
  };
  const set = (key: keyof typeof initial) => (value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setServer((current) => ({ ...current, [key]: undefined }));
  };

  // Edit: what changed, per endpoint.
  const comparable = { ...values, phone: normalizePhoneInput(values.phone) ? formatPhone(normalizePhoneInput(values.phone)) : values.phone };
  const details: Record<string, string | null> = contact ? changedFields(initial, comparable) : {};
  if (details.phone !== undefined) details.phone = values.phone.trim();
  if (contact && brand !== initialBrand) details.brand_id = brand === ALL_BRANDS ? null : brand;
  const before = flagsOf(contact);
  const flagChanges = Object.fromEntries(
    (Object.keys(before) as (keyof ContactFlags)[])
      .filter((key) => effectiveFlags[key] !== before[key])
      .map((key) => [key, effectiveFlags[key]]),
  ) as Partial<ContactFlags>;
  const changed = !contact || Object.keys(details).length > 0 || Object.keys(flagChanges).length > 0;

  function mapError(cause: unknown): { fields: Partial<Record<Field, string>>; alert: DialogAlert } {
    const fields: Partial<Record<Field, string>> = {};
    if (isApiError(cause, 'CLIENT_CONTACT_EMAIL_REQUIRED')) fields.email = text.emailRequired;
    // The chosen brand moved to another business since the page loaded (D3): an alert, no field error,
    // because the brand options themselves are stale.
    if (isApiError(cause, 'CLIENT_CONTACT_BRAND_MISMATCH')) return { fields, alert: text.brandMoved };
    for (const [name, detail] of fieldDetails(cause)) {
      // CORE names a brand of another business with field brand_id (contact_brand_business_mismatch).
      const key = name === 'brand_id' ? 'brand' : (['name', 'position', 'email', 'phone'] as const).find((item) => item === name);
      if (!key || fields[key]) continue;
      fields[key] =
        key === 'brand' ? text.brandMismatch : detail.reason === 'phone_format' ? copy.phoneInvalid : detail.message;
    }
    if (Object.keys(fields).length) return { fields, alert: null };
    return { fields, alert: dialogAlert(cause, copy, { CLIENT_PRIMARY_CONTACT_PROTECTED: text.primaryProtected }) };
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending || create.isPending || !changed) return;
    setServer({});
    setAlert(null);
    if (!allowSubmit()) return;

    if (!contact) {
      try {
        await create.mutateAsync({
          name: values.name.trim(),
          ...(values.position.trim() ? { position: values.position.trim() } : {}),
          ...(values.email.trim() ? { email: values.email.trim() } : {}),
          ...(values.phone.trim() ? { phone: values.phone.trim() } : {}),
          brand_id: brand === ALL_BRANDS ? null : brand,
          ...effectiveFlags,
        });
      } catch (cause) {
        const mapped = mapError(cause);
        setServer(mapped.fields);
        setAlert(mapped.alert);
        if (!mapped.alert) focusFirstInvalid(formId);
      }
      return;
    }

    const steps = contactSaveOrder({
      detailsChanged: Object.keys(details).length > 0,
      flagsChanged: Object.keys(flagChanges).length > 0,
      billingBefore: before.is_billing,
      billingAfter: effectiveFlags.is_billing,
    });
    setPending(true);
    try {
      await runContactSave(steps, (step) =>
        step === 'details'
          ? manageApi.updateContact(clientId, business.id, contact.id, details)
          : manageApi.updateContactFlags(clientId, business.id, contact.id, flagChanges),
      );
      await queryClient.invalidateQueries({ queryKey: clientKeys.all });
      showToast({ title: text.saved, variant: 'success' });
      onClose();
    } catch (error) {
      const failure = error instanceof ContactSaveError ? error : null;
      const mapped = mapError(failure ? failure.cause : error);
      setServer(mapped.fields);
      // The first call is stored; say so and show the stored state.
      if (failure?.saved.length) {
        setAlert(text.partial);
        void queryClient.invalidateQueries({ queryKey: clientKeys.all });
      } else setAlert(mapped.alert);
      if (Object.keys(mapped.fields).length) focusFirstInvalid(formId);
    } finally {
      setPending(false);
    }
  }

  return (
    <ManageDialog
      open={open}
      onClose={onClose}
      formId={formId}
      size="lg"
      title={contact ? text.edit : text.add}
      description={text.description(business.alias)}
      alert={alert}
      submitLabel={contact ? copy.save : text.add}
      pendingLabel={copy.saving}
      cancelLabel={copy.cancel}
      pending={pending || create.isPending}
      canSubmit={changed}
      onSubmit={submit}
    >
      <section className="clients-form-section" aria-labelledby={`${formId}-who`}>
        <h3 id={`${formId}-who`}>{text.who}</h3>
        <div className="clients-form-pair">
          <AppInput clearable={false} {...fieldProps('name')} label={text.name} maxLength={254} value={values.name} onChange={set('name')} />
          <AppInput clearable={false} {...fieldProps('position')} label={copy.optional(text.position)} maxLength={254} value={values.position} onChange={set('position')} />
        </div>
      </section>

      <RoleCards flags={effectiveFlags} lockedPrimary={lockedPrimary} lockedText={lockedText} onChange={setFlags} />

      <section className="clients-form-section" aria-labelledby={`${formId}-reach`}>
        <h3 id={`${formId}-reach`}>{text.reach}</h3>
        <div className="clients-form-pair">
          <AppInput
            clearable={false}
            {...fieldProps('email')}
            label={effectiveFlags.is_billing ? text.email : copy.optional(text.email)}
            hint={effectiveFlags.is_billing ? text.emailBillingHint : undefined}
            type="email"
            maxLength={254}
            value={values.email}
            onChange={set('email')}
          />
          <AppInput clearable={false} {...fieldProps('phone')} label={copy.optional(text.phone)} hint={copy.phoneHint} inputMode="tel" maxLength={40} value={values.phone} onChange={set('phone')} />
        </div>
      </section>

      <section className="clients-form-section" aria-labelledby={`${formId}-handles`}>
        <h3 id={`${formId}-handles`}>{text.handles}</h3>
        <AppSelect
          {...fieldProps('brand')}
          label={text.brand}
          hint={text.brandHint}
          options={[
            { value: ALL_BRANDS, label: text.allBrands },
            ...business.brands.map((item) => ({ value: item.id, label: item.name })),
          ]}
          value={brand}
          onChange={(value) => {
            setBrand(value ? String(value) : ALL_BRANDS);
            setServer((current) => ({ ...current, brand: undefined }));
          }}
        />
      </section>
    </ManageDialog>
  );
}

/** Delete a contact (DELETE …/contacts/{id}); the primary is refused while other contacts exist. */
export function DeleteContactDialog({
  open,
  onClose,
  clientId,
  businessId,
  contact,
}: {
  open: boolean;
  onClose: () => void;
  clientId: string;
  businessId: string;
  contact: Contact | null;
}) {
  const copy = useManageCopy();
  const text = copy.contact;
  const remove = useApiMutation(
    (target: Contact) => manageApi.deleteContact(clientId, businessId, target.id),
    { success: text.deleted, invalidate: [clientKeys.all], toastErrors: false, onSuccess: onClose },
  );
  return (
    <DeleteDialog
      open={contact !== null && open}
      onClose={onClose}
      title={text.deleteTitle}
      message={contact ? text.deleteMessage(contact.name) : ''}
      confirmLabel={text.delete}
      cancelLabel={copy.cancel}
      pending={remove.isPending}
      onConfirm={async () => {
        if (!contact) return null;
        try {
          await remove.mutateAsync(contact);
          return null;
        } catch (cause) {
          return dialogAlert(cause, copy, { CLIENT_PRIMARY_CONTACT_PROTECTED: text.primaryProtected });
        }
      }}
    />
  );
}
