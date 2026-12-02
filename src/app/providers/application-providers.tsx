import { DLocalizationProvider, DThemeProvider, DToastProvider } from '@digvation/ui';
import { QueryClientProvider } from '@tanstack/react-query';
import type { PropsWithChildren } from 'react';
import { useState } from 'react';
import { AuthProvider } from '../../features/auth/auth-provider';
import { COMMON_COPY } from '../../shared/copy/common-copy';
import { useDisplayLocale } from '../../shared/format/locale';
import { THEME_TOKENS, useResolvedMode } from '../../shared/theme/appearance';
import { createApplicationQueryClient } from './query-client';

export function ApplicationProviders({ children }: PropsWithChildren) {
  const [queryClient] = useState(createApplicationQueryClient);
  const mode = useResolvedMode();
  const locale = useDisplayLocale();

  return (
    <DThemeProvider mode={mode} radius="default" tokens={THEME_TOKENS[mode]}>
      {/* Design-system messages the product copy owns (docs/design/01-06-copy.md). */}
      <DLocalizationProvider
        locale={locale}
        messages={{ 'dataTable.toggleFilters': COMMON_COPY[locale].filterToggle }}
      >
        <DToastProvider>
          <QueryClientProvider client={queryClient}>
            <AuthProvider>{children}</AuthProvider>
          </QueryClientProvider>
        </DToastProvider>
      </DLocalizationProvider>
    </DThemeProvider>
  );
}
