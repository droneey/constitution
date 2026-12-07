import { describe, expect, it } from 'bun:test';

import type { ReactNode } from 'react';
import { isValidElement } from 'react';

import { renderToStaticMarkup } from 'react-dom/server';

import type { Navigation } from '#/features/content';
import { NavigationEntryKind } from '#/features/content';
import type { PageTreeNode } from '#/libs/ui';

import { navigationIcons } from '../docs-frame-widget.constants';
import { convertPageTree } from '../docs-frame-widget.utils';

interface Outline {
  readonly children?: readonly Outline[];
  readonly icon?: string | undefined;
  readonly index?: Outline;
  readonly name: string;
  readonly type: string;
  readonly url?: string;
}

const readIconName = (icon: ReactNode): string | undefined =>
  isValidElement(icon)
    ? Object.entries(navigationIcons).find(([, component]) => component === icon.type)?.[0]
    : undefined;

const describeOutline = (node: PageTreeNode): Outline => ({
  ...(node.type === 'folder'
    ? {
        children: node.children.map(describeOutline),
      }
    : {}),
  ...('icon' in node && node.icon !== undefined
    ? {
        icon: readIconName(node.icon),
      }
    : {}),
  ...(node.type === 'folder' && node.index !== undefined
    ? {
        index: describeOutline(node.index),
      }
    : {}),
  name: renderToStaticMarkup(node.name),
  type: node.type,
  ...(node.type === 'page'
    ? {
        url: node.url,
      }
    : {}),
});

const navigation: Navigation = {
  entries: [
    {
      kind: NavigationEntryKind.Separator,
      title: 'Start',
    },
    {
      icon: 'BookOpenText',
      kind: NavigationEntryKind.Page,
      title: 'Overview',
      url: '/docs',
    },
    {
      icon: 'NoSuchIcon',
      kind: NavigationEntryKind.Page,
      title: 'Start',
      url: '/docs/quick-start',
    },
    {
      entries: [
        {
          icon: 'Tags',
          kind: NavigationEntryKind.Link,
          title: 'Glossary',
          url: '/docs/glossary',
        },
        {
          kind: NavigationEntryKind.Link,
          title: 'Placement',
          url: '/docs/core:authoring#placement',
        },
        {
          kind: NavigationEntryKind.Link,
          title: 'Source',
          url: 'https://example.com/source',
        },
      ],
      icon: 'ScrollText',
      index: {
        kind: NavigationEntryKind.Page,
        title: 'Guides',
        url: '/docs/guides',
      },
      kind: NavigationEntryKind.Folder,
      title: 'Guides',
    },
    {
      entries: [],
      kind: NavigationEntryKind.Folder,
      title: 'Empty',
    },
  ],
  title: 'Constitution',
};

describe('convertPageTree', () => {
  it('should lay the navigation out as the sidebar shows it, with its icons and its links to whole pages marked', () => {
    // Act
    const tree = convertPageTree(navigation);

    // Assert
    expect({
      children: tree.children.map(describeOutline),
      name: tree.name,
    }).toStrictEqual({
      children: [
        {
          name: 'Start',
          type: 'separator',
        },
        {
          icon: 'BookOpenText',
          name: 'Overview',
          type: 'page',
          url: '/docs',
        },
        {
          name: 'Start',
          type: 'page',
          url: '/docs/quick-start',
        },
        {
          children: [
            {
              icon: 'Tags',
              name: expect.stringMatching(/^Glossary<svg[^>]*data-cross-link=""/u),
              type: 'page',
              url: '/docs/glossary#main',
            },
            {
              name: expect.stringMatching(/^Placement<svg[^>]*data-cross-link=""/u),
              type: 'page',
              url: '/docs/core:authoring#placement',
            },
            {
              name: 'Source',
              type: 'page',
              url: 'https://example.com/source',
            },
          ],
          icon: 'ScrollText',
          index: {
            name: 'Guides',
            type: 'page',
            url: '/docs/guides',
          },
          name: 'Guides',
          type: 'folder',
        },
        {
          children: [],
          name: 'Empty',
          type: 'folder',
        },
      ],
      name: 'Constitution',
    });
  });
});
