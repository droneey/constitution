import type { ReactElement, RefCallback } from 'react';
import { use } from 'react';

import { useGlide } from '@droneey/design-browser/react-dom';

import { DocsPage, mdxComponents, useSidebar } from '#/libs/ui';
import { MAIN_CONTENT_ID } from '#/shared/constants';

import { GLIDE_LISTS } from '../../../../constants';
import type { DocsPageEntry } from '../../docs-page.types';
import { pageSlots } from './docs-page-content.constants';
import { useCollapsedOnNarrowScreen } from './docs-page-content.hooks';

interface DocsPageContentProps {
  hasNavigated: boolean;
  isScreenNarrow: (() => boolean) | undefined;
  page: DocsPageEntry;
  pageKey: string;
}

// Why: the page panel remounts after the router resolves, so the heading takes focus as it
// attaches.
const focusOnAttach: RefCallback<HTMLHeadingElement> = (heading) =>
  heading?.focus({
    preventScroll: true,
  });

export function DocsPageContent({
  hasNavigated,
  isScreenNarrow,
  page,
  pageKey,
}: DocsPageContentProps): ReactElement {
  const { toc } = use(page.load());
  const Body = page.body;

  const { setCollapsed } = useSidebar();

  // Why: here, not in the root: the lists are on the page only once this content, which waits for
  // its body, is hydrated.
  useGlide(GLIDE_LISTS);
  // Why: here, not in the sidebar: collapsed before this content hydrates, its header would no
  // longer match the server's, rendered beside an open sidebar.
  useCollapsedOnNarrowScreen({
    collapse: () => setCollapsed(true),
    isScreenNarrow,
    pageKey,
  });

  // Why: keyed by the page, the panel and the TOC's observer remount on each page, or it watches
  // the old headings; the page is a stop of the keyboard, as the sidebar's list is, so the arrows
  // scroll it.
  return (
    <DocsPage
      id={MAIN_CONTENT_ID}
      key={pageKey}
      role='main'
      slots={pageSlots}
      tabIndex={0}
      toc={toc}
    >
      <DocsPage.Title
        ref={hasNavigated ? focusOnAttach : undefined}
        tabIndex={-1}
      >
        {page.title}
      </DocsPage.Title>
      <DocsPage.Description data-docs-description=''>{page.description}</DocsPage.Description>
      <DocsPage.Body data-docs-body=''>
        <Body components={mdxComponents} />
      </DocsPage.Body>
    </DocsPage>
  );
}
