import { replaceSource } from 'fumadocs-core/mdx-plugins/stringifier';
import type { PhrasingContent, Root, Table, TableCell, TableRow } from 'mdast';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { visit } from 'unist-util-visit';
import type { VFile } from 'vfile';

import { createTextNode, replaceFencedBlocks } from '#/libs/mdast';

import type { BookTerm } from '../../domain/page/types';
import { TERMS_HEADER, TERMS_LANGUAGE } from '../constants';

interface TermsOptions {
  terms: readonly BookTerm[];
}

const createCell = (children: PhrasingContent[]): TableCell => ({
  children,
  // Stryker disable next-line StringLiteral: mdast-util-to-hast renders each cell of a row as one whatever its type, so the page is the same
  type: 'tableCell',
});

const createRow = (cells: TableCell[]): TableRow => ({
  children: cells,
  type: 'tableRow',
});

// Why: a definition names other concepts in bold, which the table keeps; it holds no block,
// so one paragraph. Its nodes lose the places they have in the definition,
// which the page's text for language models would take for places in the page.
const parseDefinition = (definition: string): PhrasingContent[] => {
  const tree = fromMarkdown(definition);

  visit(tree, (node) => {
    node.position = undefined;
  });

  const [paragraph] = tree.children;

  return paragraph?.type === 'paragraph' ? paragraph.children : [];
};

const createTermRow = (term: BookTerm): TableRow =>
  createRow([
    createCell([
      {
        children: [
          createTextNode(term.preferred),
        ],
        type: 'link',
        url: term.address,
      },
    ]),
    createCell([
      createTextNode(term.admitted.join(', ')),
    ]),
    createCell([
      createTextNode(term.kindOf),
    ]),
    createCell([
      {
        type: 'inlineCode',
        value: term.place,
      },
    ]),
    createCell(parseDefinition(term.definition)),
  ]);

const createTable = (terms: readonly BookTerm[]): Table => ({
  children: [
    createRow(
      TERMS_HEADER.map((title) =>
        createCell([
          createTextNode(title),
        ]),
      ),
    ),
    ...terms.map(createTermRow),
  ],
  type: 'table',
});

const formatRow = (cells: readonly string[]): string => `| ${cells.join(' | ')} |`;

const formatTable = (terms: readonly BookTerm[]): string =>
  [
    formatRow(TERMS_HEADER),
    formatRow(TERMS_HEADER.map(() => '---')),
    ...terms.map((term) =>
      formatRow([
        `[${term.preferred}](${term.address})`,
        term.admitted.join(', '),
        term.kindOf,
        `\`${term.place}\``,
        term.definition.replaceAll('|', '\\|'),
      ]),
    ),
  ].join('\n');

const remarkTerms =
  (options: TermsOptions) =>
  (tree: Root, file: VFile): void => {
    replaceFencedBlocks(tree, TERMS_LANGUAGE, () => {
      const table = createTable(options.terms);

      replaceSource(file, table, formatTable(options.terms));

      return table;
    });
  };

export { remarkTerms };
