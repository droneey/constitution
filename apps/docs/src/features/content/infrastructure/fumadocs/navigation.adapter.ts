import type { ReactNode } from 'react';

import type { Folder, Item, Node, Root } from 'fumadocs-core/page-tree';

import type {
  Navigation,
  NavigationEntry,
  NavigationLink,
  NavigationPage,
} from '../../application/contracts';
import { NavigationEntryKind } from '../../application/contracts';
import { convertNameToText } from './pages.adapter';

// Why: the loader keeps an icon's name as the text the page or the sidebar gives, since no plugin
// turns it into an element.
const createIconField = (
  icon: ReactNode,
): {
  icon?: string;
} =>
  typeof icon === 'string'
    ? {
        icon,
      }
    : {};

const convertPage = (page: Item): NavigationPage => ({
  ...createIconField(page.icon),
  kind: NavigationEntryKind.Page,
  title: convertNameToText(page.name),
  url: page.url,
});

// Why: an entry the sidebar declares by its address holds no page file of its own.
const convertItem = (entry: Item): NavigationLink | NavigationPage =>
  entry.$ref === undefined
    ? {
        ...createIconField(entry.icon),
        kind: NavigationEntryKind.Link,
        title: convertNameToText(entry.name),
        url: entry.url,
      }
    : convertPage(entry);

const convertFolder = (folder: Folder): NavigationEntry => ({
  entries: folder.children.map(convertEntry),
  ...createIconField(folder.icon),
  ...(folder.index === undefined
    ? {}
    : {
        index: convertPage(folder.index),
      }),
  kind: NavigationEntryKind.Folder,
  title: convertNameToText(folder.name),
});

const convertEntry = (node: Node): NavigationEntry => {
  switch (node.type) {
    case 'folder':
      return convertFolder(node);
    case 'page':
      return convertItem(node);
    case 'separator':
      return {
        kind: NavigationEntryKind.Separator,
        title: convertNameToText(node.name),
      };
  }
};

export const convertNavigation = (root: Root): Navigation => ({
  entries: root.children.map(convertEntry),
  title: convertNameToText(root.name),
});
