import { api, seg, type Query } from '../../shared/api/client';
import type { Dto } from '../../shared/api/types';

export type Client = Dto<'ClientDto'>;
export type ClientStatus = Client['status'];
/** A row of GET /clients: the client with its business and active brand counts. */
export type ClientListItem = Dto<'ClientListItemDto'>;
export type ClientDetail = Dto<'ClientDetailDto'>;
export type Business = Dto<'ClientDetailBusinessDto'>;
export type BusinessBrand = Dto<'ClientDetailBrandDto'>;
export type Contact = Dto<'ClientDetailContactDto'>;
export type LegalEntity = Dto<'ClientDetailLegalEntityDto'>;
export type BrandDetail = Dto<'BrandDetailDto'>;
export type BillTo = Dto<'BillToDto'>;
export type Recipients = Dto<'RecipientsDto'>;
export type ResolvedContact = Dto<'ResolvedContactDto'>;
export type BusinessType = Dto<'BusinessTypeDto'>;
/** A row of GET /business-types: the type with the number of brands that use it (D48). */
export type BusinessTypeListItem = Dto<'BusinessTypeListItemDto'>;
/** A status change of the client, one of its brands or legal entities (D42). */
export type LifecycleEvent = Dto<'ClientLifecycleEventDto'>;
export type LifecycleResourceType = LifecycleEvent['resource_type'];

export const clientsApi = {
  list: (query: Query) => api.list<ClientListItem>('/clients', query),
  detail: (clientId: string) => api.get<ClientDetail>(`/clients/${seg(clientId)}`),
  create: (body: Dto<'CreateClientDto'>) => api.post<Dto<'ClientMutationResponseDto'>>('/clients', body),
  update: (clientId: string, body: Dto<'UpdateClientDto'>) =>
    api.patch<Dto<'ClientMutationResponseDto'>>(`/clients/${seg(clientId)}`, body),
  transition: (clientId: string, body: Dto<'ClientLifecycleTransitionDto'>) =>
    api.patch<Dto<'ClientLifecycleResponseDto'>>(`/clients/${seg(clientId)}/status`, body),
  brand: (clientId: string, brandId: string) =>
    api.get<BrandDetail>(`/clients/${seg(clientId)}/brands/${seg(brandId)}`),
  /** `page`, `limit` and `resource_type` (none for every type); newest first. */
  lifecycleEvents: (clientId: string, query: Query) =>
    api.list<LifecycleEvent>(`/clients/${seg(clientId)}/lifecycle-events`, query),
  activeBusinessTypes: () => api.get<Dto<'BusinessTypeActiveListDto'>>('/business-types/active'),
};

/** The business type master list (docs/design/09 and 12): `search`, `status`, `page`, `limit` (D47). */
export const businessTypesApi = {
  list: (query: Query) => api.list<BusinessTypeListItem>('/business-types', query),
  create: (body: Dto<'CreateBusinessTypeDto'>) => api.post<Dto<'BusinessTypeMutationResponseDto'>>('/business-types', body),
  rename: (id: string, body: Dto<'UpdateBusinessTypeDto'>) =>
    api.patch<Dto<'BusinessTypeMutationResponseDto'>>(`/business-types/${seg(id)}`, body),
  transition: (id: string, body: Dto<'BusinessTypeStatusDto'>) =>
    api.patch<Dto<'BusinessTypeLifecycleResponseDto'>>(`/business-types/${seg(id)}/status`, body),
};

const business = (clientId: string, businessId: string) => `/clients/${seg(clientId)}/businesses/${seg(businessId)}`;
const brand = (clientId: string, brandId: string) => `/clients/${seg(clientId)}/brands/${seg(brandId)}`;

/** Managing a client's businesses, legal entities, brands and contacts (docs/design/08-manage.html). */
export const manageApi = {
  createBusiness: (clientId: string, body: Dto<'CreateBusinessDto'>) =>
    api.post<Dto<'BusinessMutationResponseDto'>>(`/clients/${seg(clientId)}/businesses`, body),
  updateBusiness: (clientId: string, businessId: string, body: Dto<'UpdateBusinessDto'>) =>
    api.patch<Dto<'BusinessMutationResponseDto'>>(business(clientId, businessId), body),
  deleteBusiness: (clientId: string, businessId: string) =>
    api.delete<Dto<'BusinessMutationResponseDto'>>(business(clientId, businessId)),

  createLegalEntity: (clientId: string, businessId: string, body: Dto<'CreateLegalEntityDto'>) =>
    api.post<Dto<'LegalEntityMutationResponseDto'>>(`${business(clientId, businessId)}/legal-entity`, body),
  updateLegalEntity: (clientId: string, businessId: string, body: Dto<'UpdateLegalEntityDto'>) =>
    api.patch<Dto<'LegalEntityMutationResponseDto'>>(`${business(clientId, businessId)}/legal-entity`, body),
  transitionLegalEntity: (clientId: string, businessId: string, body: Dto<'LegalEntityStatusDto'>) =>
    api.patch<Dto<'LegalEntityLifecycleResponseDto'>>(`${business(clientId, businessId)}/legal-entity/status`, body),

  createBrand: (clientId: string, body: Dto<'CreateBrandDto'>) =>
    api.post<Dto<'BrandMutationResponseDto'>>(`/clients/${seg(clientId)}/brands`, body),
  updateBrand: (clientId: string, brandId: string, body: Dto<'UpdateBrandDto'>) =>
    api.patch<Dto<'BrandMutationResponseDto'>>(brand(clientId, brandId), body),
  moveBrand: (clientId: string, brandId: string, body: Dto<'MoveBrandDto'>) =>
    api.patch<Dto<'BrandMutationResponseDto'>>(`${brand(clientId, brandId)}/placement`, body),
  transitionBrand: (clientId: string, brandId: string, body: Dto<'BrandStatusDto'>) =>
    api.patch<Dto<'BrandLifecycleResponseDto'>>(`${brand(clientId, brandId)}/status`, body),

  createContact: (clientId: string, businessId: string, body: Dto<'CreateClientContactDto'>) =>
    api.post<Dto<'ClientContactMutationResponseDto'>>(`${business(clientId, businessId)}/contacts`, body),
  updateContact: (clientId: string, businessId: string, contactId: string, body: Dto<'UpdateClientContactDto'>) =>
    api.patch<Dto<'ClientContactMutationResponseDto'>>(`${business(clientId, businessId)}/contacts/${seg(contactId)}`, body),
  updateContactFlags: (clientId: string, businessId: string, contactId: string, body: Dto<'ClientContactFlagsDto'>) =>
    api.patch<Dto<'ClientContactMutationResponseDto'>>(
      `${business(clientId, businessId)}/contacts/${seg(contactId)}/flags`,
      body,
    ),
  deleteContact: (clientId: string, businessId: string, contactId: string) =>
    api.delete<Dto<'ClientContactMutationResponseDto'>>(`${business(clientId, businessId)}/contacts/${seg(contactId)}`),
};
