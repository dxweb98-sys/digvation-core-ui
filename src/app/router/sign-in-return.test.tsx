import { DLocalizationProvider, DToastProvider } from '@digvation/ui';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthContext, type AuthStatus } from '../../features/auth/auth-context';
import { LoginPage } from '../../features/auth/pages/login-page';
import { envelope, mockFetch } from '../../test/fetch-mock';
import { TEST_USER } from '../../test/render-app';
import { HomePage } from './home-page';

/** docs/design/15-copy.md C: after sign-in, `from` only when the account may open it. */
function Landed() {
  const location = useLocation();
  return <p data-testid="landed">{`${location.pathname}${location.search}`}</p>;
}

function signIn(from: string | undefined, permissions: string[]) {
  mockFetch(() => envelope({ roles: ['ADMIN'], permissions }));
  function App() {
    const [status, setStatus] = useState<AuthStatus>('anonymous');
    return (
      <AuthContext.Provider
        value={{
          status,
          user: status === 'authenticated' ? TEST_USER : null,
          login: async () => setStatus('authenticated'),
          logout: async () => undefined,
          setUser: () => undefined,
          endSession: () => undefined,
          signedOutNotice: null,
        }}
      >
        <MemoryRouter initialEntries={[{ pathname: '/login', state: from ? { from } : null }]}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<HomePage />} />
            <Route path="*" element={<Landed />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );
  }
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <DLocalizationProvider locale="id-ID">
        <DToastProvider>
          <App />
        </DToastProvider>
      </DLocalizationProvider>
    </QueryClientProvider>,
  );
  fireEvent.change(screen.getByLabelText(/email atau username/i, { selector: 'input' }), { target: { value: 'ops' } });
  fireEvent.change(screen.getByLabelText(/^kata sandi$/i, { selector: 'input' }), { target: { value: 'pw' } });
  fireEvent.submit(document.getElementById('login-form') as HTMLFormElement);
}

afterEach(() => vi.unstubAllGlobals());

describe('sign-in return path', () => {
  it('goes back to the page the account may open, with its query', async () => {
    signIn('/users?status=active', ['users.read', 'clients.read']);
    expect(await screen.findByTestId('landed')).toHaveTextContent('/users?status=active');
  });

  it('goes to the first page the account may open, with no error, when it may not open `from`', async () => {
    signIn('/audit', ['clients.read', 'users.read']);
    expect(await screen.findByTestId('landed')).toHaveTextContent(/^\/clients$/);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('goes to the first page the account may open without `from`', async () => {
    signIn(undefined, ['users.read']);
    await waitFor(() => expect(screen.getByTestId('landed')).toHaveTextContent(/^\/users$/));
  });
});
