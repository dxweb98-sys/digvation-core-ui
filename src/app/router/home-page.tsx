import { Lock } from 'lucide-react';
import { Navigate, useLocation } from 'react-router';
import { useInvitationsCopy } from '../../shared/copy/invitations-copy';
import { usePermissions } from '../../features/auth/use-permissions';
import { AppAction } from '../../shared/ui/app-action';
import { ContentSkeleton } from '../../shared/ui/content-skeleton';
import { Page, PageHeader } from '../../shared/ui/page';
import { StateBlock } from '../../shared/ui/state-block';
import { canOpenPath, firstVisibleRoute, NAVIGATION_GROUPS, visibleNavigation } from '../shell/navigation-items';

/**
 * Sends the operator to the page sign-in came from when they may open it (docs/design/15-copy.md C), otherwise
 * to the first area they may open; without one, the no-role card (05-invitations.html, N01).
 */
export function HomePage() {
  const copy = useInvitationsCopy();
  const from = (useLocation().state as { from?: string } | null)?.from;
  const { resolved, canAny, refetch, refetching } = usePermissions();
  if (!resolved) return <ContentSkeleton label="memuat akses Anda" />;
  if (from && from !== '/' && from.startsWith('/') && canOpenPath(from, canAny)) return <Navigate to={from} replace />;
  const target = firstVisibleRoute(visibleNavigation(NAVIGATION_GROUPS, canAny));
  if (target) return <Navigate to={target} replace />;
  return (
    <Page>
      <PageHeader title={copy.homeTitle} />
      <section className="app-state-card">
        <StateBlock
          icon={<Lock size={20} aria-hidden="true" />}
          title={copy.home.title}
          body={copy.home.body}
          action={
            <AppAction tone="secondary" loading={refetching} onClick={() => void refetch()}>
              {copy.home.reload}
            </AppAction>
          }
        />
      </section>
    </Page>
  );
}
