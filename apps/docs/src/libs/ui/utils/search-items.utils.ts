import type { SortedResult } from 'fumadocs-core/search';
import type {
  SearchResultItem,
  SearchResultRecord,
  SearchResultTable,
} from 'fumadocs-core/search/client';
import type { Element as HastElement, Root as HastRoot, RootContent } from 'hast';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { gfmTableFromMarkdown } from 'mdast-util-gfm-table';
import { toHast } from 'mdast-util-to-hast';
import { gfmTable } from 'micromark-extension-gfm-table';

// Stryker disable next-line ConditionalExpression: only an element has a tag name, so the check serves the types alone
const checkIsElement = (node: RootContent): node is HastElement => node.type === 'element';

const selectChildElements = (node: HastElement | HastRoot, tagName: string): HastElement[] => {
  const children: readonly RootContent[] = node.children;

  // Stryker disable next-line MethodExpression: only an element has a tag name, so the check serves the types alone
  return children.filter(checkIsElement).filter((child) => child.tagName === tagName);
};

// Why: Fumadocs parses the hits with `innerHTML`, which a strict CSP's Trusted Types refuse; a
// tree from the Markdown takes no HTML string, and drops the raw HTML in it.
const convertMarkdownToHast = (markdown: string): HastRoot => {
  const tree = toHast(
    fromMarkdown(markdown, {
      extensions: [
        gfmTable(),
      ],
      mdastExtensions: [
        gfmTableFromMarkdown(),
      ],
    }),
  );

  return {
    type: 'root',
    // Stryker disable next-line ConditionalExpression: a Markdown root always converts to a root
    children: tree.type === 'root' ? tree.children : Array.of(tree),
  };
};

const selectTableHeader = (
  table: HastElement,
  heads: HastElement[],
): Pick<SearchResultTable, 'header'> =>
  selectChildElements(table, 'tbody').length === 0
    ? {}
    : {
        header: {
          type: 'root',
          children: [
            {
              ...table,
              children: heads,
            },
          ],
        },
      };

// Why: as Fumadocs' own parser, it gathers the rows of a table under the header of its first
// row, a table belonging to the page before it; a Markdown table's header is one row.
const parseSearchItems = (hits: readonly SortedResult[]): SearchResultItem[] => {
  const items: SearchResultItem[] = [];
  const tables = new Map<string | undefined, SearchResultTable>();

  for (const hit of hits) {
    if (hit.type === 'page') {
      tables.clear();
    }

    const record: SearchResultRecord = {
      ...hit,
      hastContent: convertMarkdownToHast(hit.content),
    };
    // Stryker disable next-line MethodExpression: the first node of a tree from Markdown is an element
    const [first] = record.hastContent.children.filter(checkIsElement);

    if (first?.tagName !== 'table') {
      items.push(record);
      continue;
    }

    const heads = selectChildElements(first, 'thead');

    const gathered = tables.get(hit.table);
    const entry: SearchResultTable = gathered ?? {
      type: 'table',
      id: hit.id,
      columns: heads
        .flatMap((head) => selectChildElements(head, 'tr'))
        .flatMap((row) => selectChildElements(row, 'th')).length,
      ...selectTableHeader(first, heads),
      rows: [],
    };

    if (gathered === undefined) {
      items.push(entry);

      if (hit.table !== undefined) {
        tables.set(hit.table, entry);
      }
    }

    entry.rows.push(record);
  }

  return items;
};

export { parseSearchItems };
