import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { Query } from '../../shared/api/client';
import { businessTypesApi, clientsApi } from './clients-api';

export const clientKeys = {
  all: ['clients'] as const,
  list: (query?: Query) => ['clients', 'list', query ?? {}] as const,
  detail: (clientId: string) => ['clients', 'detail', clientId] as const,
  /** Under the detail key, so every change that refreshes the client also refreshes its history. */
  history: (clientId: string, query: Query) => ['clients', 'detail', clientId, 'history', query] as const,
  brand: (clientId: string, brandId: string) => ['clients', 'detail', clientId, 'brand', brandId] as const,
  businessTypes: ['business-types', 'active'] as const,
};

/** Both business type lists: invalidating `all` also refreshes the active list the brand dialogs read. */
export const businessTypeKeys = {
  all: ['business-types'] as const,
  list: (query: Query) => ['business-types', 'list', query] as const,
};

export function useBusinessTypes(query: Query) {
  return useQuery({
    queryKey: businessTypeKeys.list(query),
    queryFn: () => businessTypesApi.list(query),
    placeholderData: keepPreviousData,
  });
}

export function useClients(query: Query) {
  return useQuery({
    queryKey: clientKeys.list(query),
    queryFn: () => clientsApi.list(query),
    placeholderData: keepPreviousData,
  });
}

/** One GET /clients/{id} feeds the client page and its business pages. */
export function useClient(clientId: string) {
  return useQuery({ queryKey: clientKeys.detail(clientId), queryFn: () => clientsApi.detail(clientId) });
}

export function useBrand(clientId: string, brandId: string) {
  return useQuery({ queryKey: clientKeys.brand(clientId, brandId), queryFn: () => clientsApi.brand(clientId, brandId) });
}

export function useActiveBusinessTypes(enabled: boolean) {
  return useQuery({
    queryKey: clientKeys.businessTypes,
    queryFn: async () => (await clientsApi.activeBusinessTypes()).items,
    enabled,
    staleTime: 5 * 60_000,
  });
}

/** The status history of the client page (docs/design/13, section A): its own query, so it loads and fails on its own. */
export function useClientHistory(clientId: string, query: Query) {
  return useQuery({
    queryKey: clientKeys.history(clientId, query),
    queryFn: () => clientsApi.lifecycleEvents(clientId, query),
    placeholderData: keepPreviousData,
  });
}
