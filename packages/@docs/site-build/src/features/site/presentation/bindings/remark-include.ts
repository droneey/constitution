import { dirname, relative, resolve } from 'node:path';

import { embedSource } from 'fumadocs-core/mdx-plugins/stringifier';
import type { Heading, Link, Root, RootContent } from 'mdast';
import { fromMarkdown } from 'mdast-util-from-markdown';
import type { Processor } from 'unified';
import { visit } from 'unist-util-visit';
import type { VFile } from 'vfile';

import { readHeadingText } from '#/libs/mdast';

import type { ReadPageMarkdownUseCase } from '../../application/use-cases/queries';
import { SourceError, SourceFailure } from '../../domain/source/errors';
import { AbsolutePath } from '../../domain/source/value-objects';
import { cutSectionUnder, dropTitle } from '../utils';
import type { FindLinkedTerm } from './find-linked-term';

// Why: the title marks the link, so GitHub shows it as the plain link it is,
// to the one home of the text.
const INCLUDE_TITLE = 'include';

const TITLE_DEPTH = 1;

const DEEPEST_DEPTH = 6;

const EXTERNAL = /^([a-z][a-z0-9+.-]*:|\/)/i;

// Stryker disable next-line ArrowFunction,ConditionalExpression,EqualityOperator,StringLiteral: the site's processor parses into a root alone, so the check only narrows its type
const checkIsRoot = (node: ReturnType<Processor['parse']>): node is Root => node.type === 'root';

interface Inclusion {
  readonly anchor: string;
  readonly path: string;
}

const findIncludeLink = (node: RootContent): Link | undefined => {
  const link =
    node.type === 'paragraph' && node.children.length === 1 ? node.children[0] : undefined;

  return link?.type === 'link' && link.title === INCLUDE_TITLE ? link : undefined;
};

const parseInclusion = (url: string, from: string): Inclusion => {
  const path = url.replace(/#.*/, '');

  return {
    anchor: url.slice(path.length + 1),
    path: path === '' ? from : resolve(dirname(from), path),
  };
};

// Why: an anchor is GitHub's, which rumdl checks: the heading's words in lower case,
// its punctuation dropped.
const formatAnchor = (heading: Heading): string =>
  readHeadingText(heading)
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
    .replaceAll(' ', '-');

// Why: a link of the included text leads from its own file,
// so it is written again from the file that includes it.
const rebaseLinks = (nodes: readonly RootContent[], from: string, into: string): void => {
  for (const node of nodes) {
    visit(node, (child) => {
      if (
        (child.type === 'link' || child.type === 'image' || child.type === 'definition') &&
        !EXTERNAL.test(child.url)
      ) {
        child.url = child.url.replace(/[^#]*/, (path) =>
          relative(dirname(into), path === '' ? from : resolve(dirname(from), path)),
        );
      }
    });
  }
};

// Why: a shift only deepens a heading below the one the link stands under,
// so a depth is never above the title's.
const checkIsDepth = (depth: number): depth is Heading['depth'] =>
  // Stryker disable next-line EqualityOperator: the deepest depth is kept as it is either way
  depth <= DEEPEST_DEPTH;

const shiftHeadings = (nodes: readonly RootContent[], shift: number): void => {
  for (const node of nodes) {
    visit(node, 'heading', (heading) => {
      const depth = heading.depth + shift;

      heading.depth = checkIsDepth(depth) ? depth : DEEPEST_DEPTH;
    });
  }
};

interface Place {
  readonly depth: number;
  readonly path: string;
}

interface Host extends Place {
  readonly link: RootContent;
}

interface Expansion {
  readonly chain: readonly string[];
  readonly file: VFile;
  readonly findLinkedTerm: FindLinkedTerm;
  readonly parse: (text: string) => Root;
  readonly readPageMarkdown: ReadPageMarkdownUseCase;
}

interface IncludeOptions {
  readonly findLinkedTerm: FindLinkedTerm;
  readonly readPageMarkdown: ReadPageMarkdownUseCase;
}

/**
 * @throws {SourceError} when an included file, anchor or term is missing,
 * or a file includes itself through others
 */
const expand = (
  nodes: readonly RootContent[],
  { depth: under, path }: Place,
  expansion: Expansion,
): RootContent[] => {
  let depth = under;

  return nodes.flatMap((node) => {
    if (node.type === 'heading') {
      ({ depth } = node);
    }

    const link = findIncludeLink(node);

    if (link === undefined) {
      return [
        node,
      ];
    }

    const term = expansion.findLinkedTerm(AbsolutePath.create(path), link.url);

    // Why: a term with no definition has no text to put here,
    // so its link fails below as one to a missing section does.
    if (term !== undefined && term.definition !== '') {
      const { children } = expansion.parse(term.definition);

      embedSource(expansion.file, node, term.definition, children);

      return children;
    }

    return expandInclusion(
      parseInclusion(link.url, path),
      {
        depth,
        link: node,
        path,
      },
      expansion,
    );
  });
};

const expandInclusion = (inclusion: Inclusion, host: Host, expansion: Expansion): RootContent[] => {
  const chain = [
    ...expansion.chain,
    inclusion.path,
  ];

  if (expansion.chain.includes(inclusion.path)) {
    throw new SourceError({
      code: SourceFailure.IncludeCycle,
      details: {
        paths: chain,
      },
    });
  }

  const text = expansion.readPageMarkdown(AbsolutePath.create(inclusion.path));

  if (text === undefined) {
    throw new SourceError({
      code: SourceFailure.IncludeUnresolved,
      details: inclusion,
    });
  }

  const tree = expansion.parse(text);
  const section =
    inclusion.anchor === ''
      ? undefined
      : cutSectionUnder(tree.children, (heading) => formatAnchor(heading) === inclusion.anchor);

  if (inclusion.anchor !== '' && section === undefined) {
    throw new SourceError({
      code: SourceFailure.IncludeUnresolved,
      details: inclusion,
    });
  }

  dropTitle(tree);

  const under = section?.heading.depth ?? TITLE_DEPTH;
  const body = section?.body ?? tree.children;

  // Why: the text for language models is cut from the sources,
  // so the included one takes the link's place there before the include links it holds take theirs.
  embedSource(expansion.file, host.link, text, body);

  const nodes = expand(
    body,
    {
      depth: under,
      path: inclusion.path,
    },
    {
      ...expansion,
      chain,
    },
  );

  shiftHeadings(nodes, host.depth - under);
  rebaseLinks(nodes, inclusion.path, host.path);

  return nodes;
};

/**
 * @throws {SourceError} when an included file, anchor or term is missing,
 * or a file includes itself through others
 */
function remarkInclude(
  this: Processor,
  { findLinkedTerm, readPageMarkdown }: IncludeOptions,
): (tree: Root, file: VFile) => void {
  const parse = (text: string): Root => {
    const tree = this.parse(text);

    // Stryker disable next-line ConditionalExpression: the site's processor parses Markdown into a root alone, as the plain parser does
    return checkIsRoot(tree) ? tree : fromMarkdown(text);
  };

  return (tree, file) => {
    if (file.path === undefined) {
      return;
    }

    tree.children = expand(
      tree.children,
      {
        depth: 0,
        path: file.path,
      },
      {
        chain: [
          file.path,
        ],
        file,
        findLinkedTerm,
        parse,
        readPageMarkdown,
      },
    );
  };
}

export { remarkInclude };
