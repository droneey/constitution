import type { ReactElement } from 'react';
import { Suspense } from 'react';

import type { Page } from '#/features/content';
import { useReadNavigation } from '#/features/content';
import { PageHrefContext } from '#/features/releases';

import { DocsFrameWidget } from '../../widgets';
import { DocsPageContent } from './components';
import { useHasNavigated } from './docs-page.hooks';

interface DocsPageScreenProps {
  href: string;
  page: Page;
}

export function DocsPageScreen({ href, page }: DocsPageScreenProps): ReactElement {
  const navigation = useReadNavigation();
  const hasNavigated = useHasNavigated(page.address);

  return (
    <PageHrefContext value={href}>
      <DocsFrameWidget navigation={navigation}>
        <Suspense>
          <DocsPageContent
            hasNavigated={hasNavigated}
            page={page}
          />
        </Suspense>
      </DocsFrameWidget>
    </PageHrefContext>
  );
}
