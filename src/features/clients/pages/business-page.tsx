import { MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { formatInstant } from '../../../shared/format/date';
import { formatPhone } from '../../../shared/format/phone';
import { AppAction } from '../../../shared/ui/app-action';
import { AppMenu, AppMenuItem } from '../../../shared/ui/app-menu';
import { Page, PageHeader } from '../../../shared/ui/page';
import { useRecordTrail } from '../../../shared/ui/record-trail';
import { closeAndRefocus } from '../../../shared/ui/row-actions-focus';
import type { Business, ClientDetail, Contact } from '../clients-api';
import { clientPaths } from '../client-paths';
import { useClientsCopy } from '../../../shared/copy/clients-copy';
import { useClient } from '../clients-queries';
import {
  BillingRows,
  BrandSummary,
  CardHeading,
  ContactRow,
  EmptyRow,
  InfoCard,
  InfoRow,
  LinkRow,
  RecordStatusPill,
} from '../components/client-parts';
import { ClientPageState } from '../components/client-page-state';
import { BrandDialog } from '../components/manage/brand-dialogs';
import { BusinessDialog, DeleteBusinessDialog } from '../components/manage/business-dialogs';
import { ContactDialog, DeleteContactDialog } from '../components/manage/contact-dialogs';
import { LegalEntityDialog, LegalEntityStatusDialog } from '../components/manage/legal-entity-dialogs';
import { useManageAccess } from '../components/manage/use-manage-access';
import { useManageCopy } from '../../../shared/copy/manage-copy';
import '../clients.css';

/**
 * Business page (docs/design/07-clients.html, section C), read from the client
 * detail with no extra request; businesses and contacts are managed here
 * (docs/design/08-manage.html, sections A, B and D).
 */
export function BusinessPage() {
  const { clientId = '', businessId = '' } = useParams();
  const copy = useClientsCopy();
  const detail = useClient(clientId);
  const business = detail.data?.businesses.find((item) => item.id === businessId);
  const clientName = detail.data ? (detail.data.client.full_name ?? detail.data.client.code) : '';
  useRecordTrail(
    business
      ? [
          { label: copy.title, to: clientPaths.list },
          { label: clientName, to: clientPaths.client(clientId) },
          { label: business.alias },
        ]
      : null,
  );

  if (!detail.data) return <ClientPageState query={detail} />;
  if (!business) return <ClientPageState query={{ ...detail, isError: false }} notFound={copy.businessNotFound} />;
  return <BusinessView detail={detail.data} business={business} />;
}

type Open = 'edit' | 'delete' | 'legal' | 'legalStatus' | 'brand' | 'contact' | null;

function BusinessView({ detail, business }: { detail: ClientDetail; business: Business }) {
  const copy = useClientsCopy();
  const manage = useManageCopy();
  const { client } = detail;
  const legal = business.legal_entity;
  const { canManage, canLifecycle } = useManageAccess(client);
  const [open, setOpen] = useState<Open>(null);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [deletingContact, setDeletingContact] = useState<Contact | null>(null);
  const close = () => setOpen(null);

  // An empty business may be deleted, but never the client's only one (data model 1..n; core-v2 follow-up P6).
  const empty = business.brands.length === 0 && business.contacts.length === 0 && !legal;
  const canDelete = canManage && empty && detail.businesses.length > 1;

  const legalActions = (
    <>
      {!legal && canManage ? (
        <AppAction tone="secondary" size="sm" icon={Plus} onClick={() => setOpen('legal')}>
          {manage.legal.register}
        </AppAction>
      ) : null}
      {legal?.status === 'ACTIVE' && canManage ? (
        <AppAction tone="secondary" size="sm" onClick={() => setOpen('legal')}>
          {manage.legal.edit}
        </AppAction>
      ) : null}
      {legal && canLifecycle ? (
        <AppAction
          tone={legal.status === 'ACTIVE' ? 'danger-subtle' : 'secondary'}
          size="sm"
          onClick={() => setOpen('legalStatus')}
        >
          {legal.status === 'ACTIVE' ? manage.legal.archive : manage.legal.reactivate}
        </AppAction>
      ) : null}
    </>
  );

  const contactMenu = (contact: Contact) =>
    canManage ? (
      <AppMenu
        label={manage.contact.actions(contact.name)}
        trigger={({ open: menuOpen, ref }) => (
          <button
            ref={ref}
            type="button"
            className="clients-more clients-more-sm"
            data-row-actions={contact.id}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label={manage.contact.actions(contact.name)}
          >
            <MoreHorizontal size={16} aria-hidden="true" />
          </button>
        )}
      >
        <AppMenuItem icon={<Pencil size={16} aria-hidden="true" />} onSelect={() => setEditingContact(contact)}>
          {manage.contact.edit}
        </AppMenuItem>
        <AppMenuItem danger icon={<Trash2 size={16} aria-hidden="true" />} onSelect={() => setDeletingContact(contact)}>
          {manage.contact.delete}
        </AppMenuItem>
      </AppMenu>
    ) : undefined;

  return (
    <Page>
      <PageHeader
        title={business.alias}
        meta={
          <span className="clients-meta-line">
            <span className="clients-code">{business.code}</span>
            <span className="clients-muted">{copy.businessOf}</span>
            <Link to={clientPaths.client(client.id)} className="clients-inline-link">
              {client.full_name ?? client.code}
            </Link>
          </span>
        }
        actions={
          canManage ? (
            <>
              <AppAction tone="secondary" icon={Pencil} onClick={() => setOpen('edit')}>
                {manage.business.edit}
              </AppAction>
              {canDelete ? (
                <AppAction tone="danger-subtle" icon={Trash2} onClick={() => setOpen('delete')}>
                  {manage.business.delete}
                </AppAction>
              ) : null}
            </>
          ) : null
        }
      />
      <div className="clients-grid">
        <div className="clients-main">
          <section>
            <CardHeading title={copy.billing} first />
            <InfoCard label={copy.billing}>
              <BillingRows billTo={business.bill_to} recipients={business.recipients} contact={business.contact} />
            </InfoCard>
          </section>
          <section>
            <CardHeading
              title={copy.brands}
              count={business.brands.length}
              first
              actions={
                canManage ? (
                  <AppAction tone="secondary" size="sm" icon={Plus} onClick={() => setOpen('brand')}>
                    {manage.brand.add}
                  </AppAction>
                ) : null
              }
            />
            <InfoCard label={copy.brands}>
              {business.brands.length ? (
                business.brands.map((brand) => (
                  <LinkRow
                    key={brand.id}
                    to={clientPaths.brand(client.id, brand.id)}
                    label={brand.name}
                    aside={<RecordStatusPill status={brand.status} />}
                  >
                    <BrandSummary brand={brand} />
                  </LinkRow>
                ))
              ) : (
                <EmptyRow>{copy.noBrands}</EmptyRow>
              )}
            </InfoCard>
          </section>
          <section>
            <CardHeading
              title={copy.contacts}
              count={business.contacts.length}
              first
              actions={
                canManage ? (
                  <AppAction tone="secondary" size="sm" icon={Plus} onClick={() => setOpen('contact')}>
                    {manage.contact.add}
                  </AppAction>
                ) : null
              }
            />
            <InfoCard label={copy.contacts}>
              {business.contacts.length ? (
                business.contacts.map((contact) => (
                  <ContactRow key={contact.id} contact={contact} brands={business.brands} menu={contactMenu(contact)} />
                ))
              ) : (
                <EmptyRow>{copy.noContacts}</EmptyRow>
              )}
            </InfoCard>
          </section>
        </div>
        <aside className="clients-side">
          <CardHeading title={copy.legalEntity} first actions={legalActions} />
          <InfoCard label={copy.legalEntity}>
            {legal ? (
              <>
                <InfoRow label={copy.legalFields.name}>{legal.legal_name}</InfoRow>
                <InfoRow label={copy.legalFields.tax}>
                  {legal.tax_identifier || <span className="clients-muted">{copy.noTax}</span>}
                </InfoRow>
                <InfoRow label={copy.legalFields.address}>{legal.address}</InfoRow>
                <InfoRow label={copy.legalFields.status}>
                  <RecordStatusPill status={legal.status} />
                </InfoRow>
                {legal.status === 'ARCHIVED' ? <EmptyRow>{manage.legal.archivedNote}</EmptyRow> : null}
              </>
            ) : (
              <EmptyRow>{copy.noLegalEntity}</EmptyRow>
            )}
          </InfoCard>
          <CardHeading title={copy.businessData} />
          <InfoCard label={copy.businessData}>
            <InfoRow label={copy.fields.address}>
              {business.address || <span className="clients-muted">{copy.usesClient.address}</span>}
            </InfoRow>
            <InfoRow label={copy.fields.email}>
              {business.email || <span className="clients-muted">{copy.usesClient.email}</span>}
            </InfoRow>
            <InfoRow label={copy.fields.phone}>
              {formatPhone(business.phone) || <span className="clients-muted">{copy.usesClient.phone}</span>}
            </InfoRow>
            <InfoRow label={copy.fields.notes}>{business.notes}</InfoRow>
            <InfoRow label={copy.fields.registered}>{formatInstant(business.created_at)}</InfoRow>
          </InfoCard>
        </aside>
      </div>

      <BusinessDialog
        open={open === 'edit'}
        onClose={close}
        clientId={client.id}
        clientName={client.full_name ?? client.code}
        business={business}
      />
      <DeleteBusinessDialog open={open === 'delete'} onClose={close} clientId={client.id} business={business} />
      <LegalEntityDialog open={open === 'legal'} onClose={close} clientId={client.id} business={business} />
      <LegalEntityStatusDialog open={open === 'legalStatus'} onClose={close} clientId={client.id} business={business} />
      <BrandDialog open={open === 'brand'} onClose={close} clientId={client.id} business={business} />
      <ContactDialog open={open === 'contact'} onClose={close} clientId={client.id} business={business} />
      <ContactDialog
        open={editingContact !== null}
        onClose={() => closeAndRefocus(editingContact?.id, () => setEditingContact(null))}
        clientId={client.id}
        business={business}
        contact={editingContact ?? undefined}
      />
      <DeleteContactDialog
        open={deletingContact !== null}
        onClose={() => closeAndRefocus(deletingContact?.id, () => setDeletingContact(null))}
        clientId={client.id}
        businessId={business.id}
        contact={deletingContact}
      />
    </Page>
  );
}
