import type { ReactElement } from 'react';

import type { SidebarProps } from '#/libs/ui';
import { Sidebar, useSidebarMarked } from '#/libs/ui';

export function DocsSidebarWidget(props: SidebarProps): ReactElement {
  useSidebarMarked();

  return <Sidebar {...props} />;
}
