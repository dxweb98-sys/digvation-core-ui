import { lazy } from 'react';
import type { RouteObject } from 'react-router';
import { RequireAuthentication } from '../../features/auth/components/require-authentication';
import { AcceptInvitationPage } from '../../features/auth/pages/accept-invitation-page';
import { LoginPage } from '../../features/auth/pages/login-page';
import { PasswordResetCodePage } from '../../features/auth/pages/password-reset-code-page';
import { PasswordResetPage } from '../../features/auth/pages/password-reset-page';
import { ApplicationShell } from '../shell/application-shell';
import { HomePage } from './home-page';
import { NotFoundPage } from './not-found-page';
import { RouteErrorState } from './route-error-state';

/**
 * Pages inside the shell load on first visit, each in its own chunk; the shell
 * shows its loading state meanwhile (Suspense in ../shell/application-shell.tsx).
 * Sign in, password reset, invitation accept, the shell and home stay in the
 * main chunk.
 */
const AuditPage = lazy(() => import('../../features/access/pages/audit-page').then((module) => ({ default: module.AuditPage })));
const InvitationsPage = lazy(() => import('../../features/access/pages/invitations-page').then((module) => ({ default: module.InvitationsPage })));
const RolesPage = lazy(() => import('../../features/access/pages/roles-page').then((module) => ({ default: module.RolesPage })));
const UsersPage = lazy(() => import('../../features/access/pages/users-page').then((module) => ({ default: module.UsersPage })));
const BrandPage = lazy(() => import('../../features/clients/pages/brand-page').then((module) => ({ default: module.BrandPage })));
const BusinessPage = lazy(() => import('../../features/clients/pages/business-page').then((module) => ({ default: module.BusinessPage })));
const BusinessTypesPage = lazy(() => import('../../features/clients/pages/business-types-page').then((module) => ({ default: module.BusinessTypesPage })));
const ClientDetailPage = lazy(() => import('../../features/clients/pages/client-detail-page').then((module) => ({ default: module.ClientDetailPage })));
const ClientListPage = lazy(() => import('../../features/clients/pages/client-list-page').then((module) => ({ default: module.ClientListPage })));

/**
 * Areas in PARKED_AREAS (../parked-areas.ts) have no route until their backend
 * unit returns; their paths fall through to the not-found page.
 */
export const applicationRoutes: RouteObject[] = [
  { path: '/login', element: <LoginPage /> },
  { path: '/password-reset', element: <PasswordResetPage /> },
  { path: '/password-reset/code', element: <PasswordResetCodePage /> },
  { path: '/invitations/accept', element: <AcceptInvitationPage /> },
  {
    path: '/',
    element: (
      <RequireAuthentication>
        <ApplicationShell />
      </RequireAuthentication>
    ),
    errorElement: <RouteErrorState />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'clients', element: <ClientListPage /> },
      { path: 'clients/:clientId', element: <ClientDetailPage /> },
      { path: 'clients/:clientId/businesses/:businessId', element: <BusinessPage /> },
      { path: 'clients/:clientId/brands/:brandId', element: <BrandPage /> },
      { path: 'users', element: <UsersPage /> },
      { path: 'invitations', element: <InvitationsPage /> },
      { path: 'roles', element: <RolesPage /> },
      { path: 'audit', element: <AuditPage /> },
      { path: 'business-types', element: <BusinessTypesPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
