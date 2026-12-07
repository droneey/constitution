import type { ReactElement } from 'react';

import { DocsMessagePage } from '../../components';
import { DocsFrameWidget } from '../../widgets';

interface DocsErrorScreenProps {
  onRetry: () => void;
}

// Why: the failure may be the navigation's own, so the frame is drawn without it.
export function DocsErrorScreen({ onRetry }: DocsErrorScreenProps): ReactElement {
  return (
    <DocsFrameWidget>
      <DocsMessagePage
        description='Try again, or go back home.'
        title='This page could not be shown'
      >
        <button
          className='focusable rounded-control-base font-label text-text-accent text-label-sm underline'
          onClick={onRetry}
          type='button'
        >
          Try again
        </button>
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
