import type { ReactElement, ReactNode } from 'react';

import type { Navigation } from '#/features/content';
import { DocsLayout } from '#/libs/ui';
import { APP_NAME } from '#/shared/constants';

import { DocsNavTitle, repositoryLink } from '../../components';
import { searchTrigger, sidebar } from './docs-frame-widget.constants';
import { convertPageTree } from './docs-frame-widget.utils';

interface DocsFrameWidgetProps {
  children: ReactNode;
  navigation?: Navigation;
}

// Why: a screen that has no navigation to show, such as one for a failure, keeps the same frame.
export function DocsFrameWidget({ children, navigation }: DocsFrameWidgetProps): ReactElement {
  return (
    <DocsLayout
      links={[
        repositoryLink,
      ]}
      nav={{
        title: <DocsNavTitle />,
      }}
      slots={{
        searchTrigger,
        sidebar,
      }}
      tree={
        navigation === undefined
          ? {
              children: [],
              name: APP_NAME,
            }
          : convertPageTree(navigation)
      }
    >
      {children}
    </DocsLayout>
  );
}
