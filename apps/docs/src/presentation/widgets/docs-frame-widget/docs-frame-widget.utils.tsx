import type { ReactNode } from 'react';

import { Icon, IconName } from '@droneey/design-browser/react-dom';

import type {
  Navigation,
  NavigationEntry,
  NavigationLink,
  NavigationPage,
} from '#/features/content';
import { NavigationEntryKind } from '#/features/content';
import type { PageTreeItem, PageTreeNode, PageTreeRoot } from '#/libs/ui';
import { MAIN_CONTENT_ID } from '#/shared/constants';
import { checkIsDocsAddress } from '#/shared/utils';

import { navigationIcons } from './docs-frame-widget.constants';

const createIconField = (
  name: string | undefined,
): {
  icon?: ReactNode;
} => {
  const NavigationIcon = Object.entries(navigationIcons).find(
    ([iconName]) => iconName === name,
  )?.[1];

  return NavigationIcon === undefined
    ? {}
    : {
        icon: <NavigationIcon />,
      };
};

const convertPageItem = ({ icon, title, url }: NavigationLink | NavigationPage): PageTreeItem => ({
  ...createIconField(icon),
  name: title,
  type: 'page',
  url,
});

// Why: the library places a page, for its breadcrumbs, its neighbours and the open folder, at the
// first entry of its address, so a link to a whole page of the site leads to its main region.
const convertLinkItem = (link: NavigationLink): PageTreeItem =>
  checkIsDocsAddress(link.url)
    ? {
        ...createIconField(link.icon),
        name: (
          <>
            {link.title}
            <Icon
              data-cross-link=''
              name={IconName.Forward}
            />
          </>
        ),
        type: 'page',
        url: link.url.includes('#') ? link.url : `${link.url}#${MAIN_CONTENT_ID}`,
      }
    : convertPageItem(link);

const convertNode = (entry: NavigationEntry): PageTreeNode => {
  switch (entry.kind) {
    case NavigationEntryKind.Folder:
      return {
        ...createIconField(entry.icon),
        children: entry.entries.map(convertNode),
        ...(entry.index === undefined
          ? {}
          : {
              index: convertPageItem(entry.index),
            }),
        name: entry.title,
        type: 'folder',
      };
    case NavigationEntryKind.Link:
      return convertLinkItem(entry);
    case NavigationEntryKind.Page:
      return convertPageItem(entry);
    case NavigationEntryKind.Separator:
      return {
        name: entry.title,
        type: 'separator',
      };
  }
};

const convertPageTree = (navigation: Navigation): PageTreeRoot => ({
  children: navigation.entries.map(convertNode),
  name: navigation.title,
});

export { convertPageTree };
