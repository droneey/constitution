import type { PhrasingContent, Root, Table, TableCell, TableRow } from 'mdast';
import { fromMarkdown } from 'mdast-util-from-markdown';

import { replaceFencedBlocks, textNode } from '../markdown';
import type { BookTerm } from '../repository';
import { TERMS_HEADER, TERMS_LANGUAGE } from './remark-terms.constants';

interface TermsOptions {
  terms: readonly BookTerm[];
}

const cellOf = (children: PhrasingContent[]): TableCell => ({
  children,
  // Stryker disable next-line StringLiteral: mdast-util-to-hast renders each cell of a row as one whatever its type, so the page is the same
  type: 'tableCell',
});

const rowOf = (cells: TableCell[]): TableRow => ({
  children: cells,
  type: 'tableRow',
});

// Why: a definition names other concepts in bold, which the table keeps; it holds no block, so one paragraph.
const definitionOf = (definition: string): PhrasingContent[] => {
  const [paragraph] = fromMarkdown(definition).children;

  return paragraph?.type === 'paragraph' ? paragraph.children : [];
};

const termRowOf = (term: BookTerm): TableRow =>
  rowOf([
    cellOf([
      {
        children: [
          textNode(term.preferred),
        ],
        type: 'link',
        url: term.address,
      },
    ]),
    cellOf([
      textNode(term.admitted.join(', ')),
    ]),
    cellOf([
      textNode(term.kindOf),
    ]),
    cellOf([
      {
        type: 'inlineCode',
        value: term.place,
      },
    ]),
    cellOf(definitionOf(term.definition)),
  ]);

const tableOf = (terms: readonly BookTerm[]): Table => ({
  children: [
    rowOf(
      TERMS_HEADER.map((title) =>
        cellOf([
          textNode(title),
        ]),
      ),
    ),
    ...terms.map(termRowOf),
  ],
  type: 'table',
});

const remarkTerms =
  (options: TermsOptions) =>
  (tree: Root): void => {
    replaceFencedBlocks(tree, TERMS_LANGUAGE, () => tableOf(options.terms));
  };

export { remarkTerms };
