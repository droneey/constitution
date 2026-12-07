import type { ReactElement, ReactNode } from 'react';

import { useGlide } from '@droneey/design-browser/react-dom';

import { DocsPage } from '#/libs/ui';
import { MAIN_CONTENT_ID } from '#/shared/constants';

import { GLIDE_LISTS } from '../../constants';

interface DocsMessagePageProps {
  children: ReactNode;
  description: string;
  title: string;
}

const DISABLED = {
  enabled: false,
} as const;

// Why: a screen that holds a message, not a page of the book, keeps the page's panel, without the
// panel's table of contents, breadcrumbs and neighbours.
export function DocsMessagePage({
  children,
  description,
  title,
}: DocsMessagePageProps): ReactElement {
  useGlide(GLIDE_LISTS);

  return (
    <DocsPage
      breadcrumb={DISABLED}
      footer={DISABLED}
      id={MAIN_CONTENT_ID}
      role='main'
      tabIndex={-1}
      tableOfContent={DISABLED}
      tableOfContentPopover={DISABLED}
    >
      <DocsPage.Title>{title}</DocsPage.Title>
      <DocsPage.Description data-docs-description=''>{description}</DocsPage.Description>
      <DocsPage.Body>
        <div className='flex flex-wrap items-center gap-gap-sm'>{children}</div>
      </DocsPage.Body>
    </DocsPage>
  );
}
