import { existsSync, readFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';

import { embedSource } from 'fumadocs-core/mdx-plugins/stringifier';
import type { Heading, Root, RootContent } from 'mdast';
import { fromMarkdown } from 'mdast-util-from-markdown';
import type { Processor } from 'unified';
import { visit } from 'unist-util-visit';
import type { VFile } from 'vfile';

import { SourceError, SourceFailure } from '../../../domain/source/errors';
import { headingTextOf } from '../markdown';
import { dropTitle } from './remark-drop-title.adapter';
import { sectionUnder } from './remark-sections.adapter';

// Why: the title marks the link, so GitHub shows it as the plain link it is, to the one home of the text.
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

const inclusionOf = (node: RootContent, from: string): Inclusion | undefined => {
  const link =
    node.type === 'paragraph' && node.children.length === 1 ? node.children[0] : undefined;

  if (link?.type !== 'link' || link.title !== INCLUDE_TITLE) {
    return;
  }

  // Stryker disable next-line StringLiteral: a split holds at least one part, so the path's default is never read
  const [path = '', anchor = ''] = link.url.split('#');

  return {
    anchor,
    path: path === '' ? from : resolve(dirname(from), path),
  };
};

// Why: an anchor is GitHub's, which rumdl checks: the heading's words in lower case, its punctuation dropped.
const anchorOf = (heading: Heading): string =>
  headingTextOf(heading)
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
    .replaceAll(' ', '-');

// Why: a link of the included text leads from its own file, so it is written again from the file that includes it.
const rebaseLinks = (nodes: readonly RootContent[], from: string, into: string): void => {
  for (const node of nodes) {
    visit(node, (child) => {
      if (
        (child.type === 'link' || child.type === 'image' || child.type === 'definition') &&
        !EXTERNAL.test(child.url)
      ) {
        // Stryker disable next-line StringLiteral: a split holds at least one part, so the path's default is never read
        const [path = '', hash] = child.url.split('#');
        const target = relative(dirname(into), path === '' ? from : resolve(dirname(from), path));

        child.url = hash === undefined ? target : `${target}#${hash}`;
      }
    });
  }
};

// Why: a shift only deepens a heading below the one the link stands under, so a depth is never above the title's.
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
  readonly parse: (text: string) => Root;
}

/** @throws {SourceError} when an included file or anchor is missing, or a file includes itself through others */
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

    const inclusion = inclusionOf(node, path);

    return inclusion === undefined
      ? [
          node,
        ]
      : included(
          inclusion,
          {
            depth,
            link: node,
            path,
          },
          expansion,
        );
  });
};

const included = (inclusion: Inclusion, host: Host, expansion: Expansion): RootContent[] => {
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

  if (!existsSync(inclusion.path)) {
    throw new SourceError({
      code: SourceFailure.IncludeUnresolved,
      details: inclusion,
    });
  }

  // Stryker disable next-line StringLiteral: Bun reads text whatever the encoding names
  const text = readFileSync(inclusion.path, 'utf8');
  const tree = expansion.parse(text);
  const section =
    inclusion.anchor === ''
      ? undefined
      : sectionUnder(tree.children, (heading) => anchorOf(heading) === inclusion.anchor);

  if (inclusion.anchor !== '' && section === undefined) {
    throw new SourceError({
      code: SourceFailure.IncludeUnresolved,
      details: inclusion,
    });
  }

  dropTitle(tree);

  const under = section?.heading.depth ?? TITLE_DEPTH;
  const body = section?.body ?? tree.children;

  // Why: the text for language models is cut from the sources, so the included one takes the link's place there
  // before the include links it holds take theirs.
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
 * Puts in place of each paragraph that holds only a link titled `include` the file or the section it links to: its
 * headings under the heading the link stands under, its links written from the file that includes it. The text for
 * language models takes the included source in the link's place too.
 *
 * @throws {SourceError} when an included file or anchor is missing, or a file includes itself through others
 */
function remarkInclude(this: Processor): (tree: Root, file: VFile) => void {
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
        parse,
      },
    );
  };
}

export { remarkInclude };
