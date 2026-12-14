import type { PhrasingContent, Root, Table, TableCell, TableRow } from 'mdast';
import { fromMarkdown } from 'mdast-util-from-markdown';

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
// so one paragraph.
const parseDefinition = (definition: string): PhrasingContent[] => {
  const [paragraph] = fromMarkdown(definition).children;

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

const remarkTerms =
  (options: TermsOptions) =>
  (tree: Root): void => {
    replaceFencedBlocks(tree, TERMS_LANGUAGE, () => createTable(options.terms));
  };

export { remarkTerms };
