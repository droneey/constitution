import type { ReactElement, RefCallback } from 'react';

import { useGlide } from '@droneey/design-browser/react-dom';

import type { Page } from '#/features/content';
import { useLoadPageBody } from '#/features/content';
import { DocsPage, mdxComponents, useSidebarCollapsedOnNarrowScreen } from '#/libs/ui';
import { MAIN_CONTENT_ID } from '#/shared/constants';

import { GLIDE_LISTS } from '../../../../constants';
import { pageSlots } from './docs-page-content.constants';

interface DocsPageContentProps {
  hasNavigated: boolean;
  page: Page;
}

// Why: the page panel remounts after the router resolves, so the heading takes focus as it
// attaches.
const focusOnAttach: RefCallback<HTMLHeadingElement> = (heading) =>
  heading?.focus({
    preventScroll: true,
  });

export function DocsPageContent({ hasNavigated, page }: DocsPageContentProps): ReactElement {
  const { Body, toc } = useLoadPageBody(page);

  // Why: here, not in the root: the lists are on the page only once this content, which waits for
  // its body, is hydrated.
  useGlide(GLIDE_LISTS);
  // Why: here, not in the sidebar: collapsed before this content hydrates, its header would no
  // longer match the server's, rendered beside an open sidebar.
  useSidebarCollapsedOnNarrowScreen(page.address);

  // Why: keyed by the page, the panel and the TOC's observer remount on each page, or it watches
  // the old headings; the page is a stop of the keyboard, as the sidebar's list is, so the arrows
  // scroll it.
  return (
    <DocsPage
      id={MAIN_CONTENT_ID}
      key={page.address}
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
