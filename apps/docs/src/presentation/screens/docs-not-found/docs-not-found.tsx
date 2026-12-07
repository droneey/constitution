import type { ReactElement } from 'react';

import { useReadNavigation } from '#/features/content';

import { DocsMessagePage } from '../../components';
import { DocsFrameWidget } from '../../widgets';

export function DocsNotFoundScreen(): ReactElement {
  const navigation = useReadNavigation();

  return (
    <DocsFrameWidget navigation={navigation}>
      <DocsMessagePage
        description='The page you are looking for may have moved or been removed.'
        title='Page not found'
      >
        <a
          className='focusable rounded-control-base font-label text-text-accent text-label-sm underline'
          href='/'
        >
          Back to home
        </a>
      </DocsMessagePage>
    </DocsFrameWidget>
  );
}
