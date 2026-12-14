import { readFileSync } from 'node:fs';
import { basename, relative } from 'node:path';

import type { ListItem, RootContent } from 'mdast';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { toString as textOf } from 'mdast-util-to-string';

import {
  checkIsHeading,
  readHeadingText,
  SECTION_HEADING_DEPTH,
  SUBSECTION_HEADING_DEPTH,
} from '#/libs/mdast';

import { ICONS_BY_ADDRESS } from '../../domain/page/constants';
import { stripMarkdownExtension } from '../../domain/page/utils';
import {
  DOCUMENTATION_SECTION,
  docsFolderPath,
  QUICK_START,
  readmeFilePath,
  siteDocuments,
  siteLayers,
} from '../../domain/source/constants';
import { SourceError, SourceFailure } from '../../domain/source/errors';
import type { AbsolutePath } from '../../domain/source/value-objects';
import type { Repository } from './repository.adapter';
import {
  findBookLayer,
  formatAddress,
  resolveLinkTarget,
  resolveRepositoryPath,
} from './repository.adapter';

interface Entry {
  address: string;
  description: string;
  layer: string | undefined;
  title: string;
}

interface Group {
  entries: Entry[];
  title: string;
}

interface Place {
  addressFromBase: string;
  pagePath: string | undefined;
}

const formatSentence = (note: string): string =>
  note === '' ? '' : `${note.charAt(0).toUpperCase()}${note.slice(1)}.`;

const parseEntry = (repository: Repository, listItem: ListItem): Entry | undefined => {
  const [paragraph] = listItem.children;

  if (paragraph?.type !== 'paragraph') {
    return;
  }

  const link = paragraph.children.find((child) => child.type === 'link');

  if (link === undefined) {
    return;
  }

  const target = resolveLinkTarget(
    repository,
    resolveRepositoryPath(repository, readmeFilePath),
    link.url,
  );

  if (target === undefined) {
    return;
  }

  return {
    address: formatAddress(repository, target.path, target.hash),
    description: formatSentence(textOf(paragraph).split(' — ')[1] ?? ''),
    layer: findBookLayer(target.path),
    title: textOf(link),
  };
};

const readReadmeNodes = (repository: Repository): RootContent[] =>
  // Stryker disable next-line StringLiteral: the parser reads a buffer as UTF-8 too
  fromMarkdown(readFileSync(resolveRepositoryPath(repository, readmeFilePath), 'utf8')).children;

const findSectionStart = (nodes: readonly RootContent[], title: string): number =>
  nodes.findIndex(
    (node) => checkIsHeading(node, SECTION_HEADING_DEPTH) && readHeadingText(node) === title,
  );

/** @throws {SourceError} when the README has no Documentation section */
const buildDocumentation = (repository: Repository): Group[] => {
  const nodes = readReadmeNodes(repository);
  const start = findSectionStart(nodes, DOCUMENTATION_SECTION);
  const end = nodes.findIndex(
    (node, index) => index > start && checkIsHeading(node, SECTION_HEADING_DEPTH),
  );
  const groups: Group[] = [];

  if (start === -1) {
    throw new SourceError({
      code: SourceFailure.ReadmeSectionMissing,
      details: {
        path: readmeFilePath,
        section: DOCUMENTATION_SECTION,
      },
    });
  }

  for (const node of nodes.slice(start + 1, end === -1 ? undefined : end)) {
    if (checkIsHeading(node, SUBSECTION_HEADING_DEPTH)) {
      groups.push({
        entries: [],
        title: readHeadingText(node),
      });
    }

    if (node.type === 'list') {
      groups
        .at(-1)
        ?.entries.push(
          ...node.children.flatMap((listItem) => parseEntry(repository, listItem) ?? []),
        );
    }
  }

  return groups;
};

const parsePlace = (baseUrl: string, address: string): Place => {
  const addressFromBase = address.startsWith(baseUrl) ? address.slice(baseUrl.length) : address;

  return {
    addressFromBase,
    pagePath: /^\/[a-z0-9/_-]+$/.test(addressFromBase) ? addressFromBase.slice(1) : undefined,
  };
};

const formatLinkEntry = ({ address, title }: Entry, addressFromBase: string): string => {
  const icon = ICONS_BY_ADDRESS[addressFromBase];

  return `${icon === undefined ? '' : `[${icon}]`}[${title}](${address})`;
};

const formatSidebarEntry = (entry: Entry, { addressFromBase, pagePath }: Place): string => {
  if (entry.layer !== undefined) {
    return entry.layer;
  }

  if (
    pagePath === undefined ||
    siteLayers.some((siteLayer) => pagePath.startsWith(`${siteLayer}/`))
  ) {
    return formatLinkEntry(entry, addressFromBase);
  }

  return `./${pagePath}`;
};

/** @throws {SourceError} when the README has no Documentation section */
const buildSidebar = (
  repository: Repository,
): {
  pages: string[];
  descriptions: Map<string, string>;
} => {
  const pages: string[] = [];
  const descriptions = new Map<string, string>();

  buildDocumentation(repository).forEach(({ entries, title }, index) => {
    pages.push(
      `---${title}---`,
      ...(index === 0
        ? [
            'index',
            QUICK_START,
          ]
        : []),
    );

    for (const entry of entries) {
      const place = parsePlace(repository.docsRoute, entry.address);

      descriptions.set(place.pagePath ?? place.addressFromBase, entry.description);
      pages.push(formatSidebarEntry(entry, place));
    }
  });

  return {
    descriptions,
    pages,
  };
};

const readSectionSummary = (repository: Repository, title: string): string | undefined => {
  const nodes = readReadmeNodes(repository);
  const start = findSectionStart(nodes, title);
  const quote = start === -1 ? undefined : nodes[start + 1];

  if (quote?.type !== 'blockquote') {
    return;
  }

  const [summary] = quote.children;

  return summary?.type === 'paragraph' ? textOf(summary) : undefined;
};

const findGuideIcon = (repository: Repository, filePath: AbsolutePath): string | undefined =>
  ICONS_BY_ADDRESS[
    `/${stripMarkdownExtension(relative(resolveRepositoryPath(repository, docsFolderPath), filePath))}`
  ];

const findDocumentIcon = (filePath: AbsolutePath): string | undefined =>
  ICONS_BY_ADDRESS[`/${siteDocuments[basename(filePath)]}`];

export { buildSidebar, findDocumentIcon, findGuideIcon, readSectionSummary };
