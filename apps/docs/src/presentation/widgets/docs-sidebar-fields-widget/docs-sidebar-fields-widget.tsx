import type { ReactElement } from 'react';

import { ReleasesWidget } from '#/features/releases';
import type { FullSearchTriggerProps } from '#/libs/ui';
import { FullSearchTrigger } from '#/libs/ui';

export function DocsSidebarFieldsWidget(props: FullSearchTriggerProps): ReactElement {
  return (
    <>
      <ReleasesWidget />
      <FullSearchTrigger {...props} />
    </>
  );
}
