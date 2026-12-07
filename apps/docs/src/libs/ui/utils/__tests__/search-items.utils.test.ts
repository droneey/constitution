import { describe, expect, it } from 'bun:test';

import type { SortedResult } from 'fumadocs-core/search';
import type { SearchResultItem } from 'fumadocs-core/search/client';
import type { Root as HastRoot, RootContent } from 'hast';

import { parseSearchItems } from '../search-items.utils';

const TABLE_HEAD = '| name | meaning |\n| - | - |';

const createHit = (
  id: string,
  content: string,
  fields: Partial<SortedResult> = {},
): SortedResult => ({
  id,
  url: `/docs#${id}`,
  type: 'text',
  content,
  ...fields,
});

const createRowHit = (id: string, row: string, table = 'terms'): SortedResult =>
  createHit(id, `${TABLE_HEAD}\n${row}`, {
    table,
  });

const describeOutline = (node: HastRoot | RootContent): string => {
  const inner = 'children' in node ? node.children.map(describeOutline).join('') : '';

  if (node.type === 'text') {
    return node.value.trim();
  }

  return `${node.type === 'element' ? node.tagName : node.type}(${inner})`;
};

const readShown = (found: SearchResultItem): unknown =>
  found.type === 'table'
    ? {
        id: found.id,
        columns: found.columns,
        header: found.header === undefined ? undefined : describeOutline(found.header),
        rows: found.rows.map((row) => row.id),
      }
    : {
        id: found.id,
        content: describeOutline(found.hastContent),
      };

describe('parseSearchItems', () => {
  it('should give a hit its Markdown as a tree', () => {
    // Act
    const items = parseSearchItems([
      createHit('intro', 'Write a *book*'),
    ]);

    // Assert
    expect(items.map(readShown)).toStrictEqual([
      {
        id: 'intro',
        content: 'root(p(Write aem(book)))',
      },
    ]);
  });

  it('should keep the hit as it came, with its tree beside it', () => {
    // Arrange
    const hit = createHit('intro', 'Write a book', {
      breadcrumbs: [
        'Guides',
      ],
    });

    // Act
    const [parsed] = parseSearchItems([
      hit,
    ]);

    // Assert
    expect(parsed).toStrictEqual({
      ...hit,
      hastContent: expect.any(Object),
    });
  });

  it('should leave out the raw HTML of a hit, so no markup reaches the page', () => {
    // Act
    const items = parseSearchItems([
      createHit('raw', 'Write <img src=x onerror=alert(1)> a book'),
    ]);

    // Assert
    expect(items.map(readShown)).toStrictEqual([
      {
        id: 'raw',
        content: 'root(p(Writea book))',
      },
    ]);
  });

  it('should give an empty hit an empty tree', () => {
    // Act
    const items = parseSearchItems([
      createHit('empty', ''),
    ]);

    // Assert
    expect(items.map(readShown)).toStrictEqual([
      {
        id: 'empty',
        content: 'root()',
      },
    ]);
  });

  it('should gather the rows of one table under the header of its first row', () => {
    // Act
    const items = parseSearchItems([
      createRowHit('pack', '| pack | the folder of blocks |'),
      createRowHit('passport', '| passport | the card of a block |'),
    ]);

    // Assert
    expect(items.map(readShown)).toStrictEqual([
      {
        id: 'pack',
        columns: 2,
        header: 'root(table(thead(tr(th(name)th(meaning)))))',
        rows: [
          'pack',
          'passport',
        ],
      },
    ]);
  });

  it('should give a table of no rows below its header no header of its own', () => {
    // Act
    const items = parseSearchItems([
      createHit('head', TABLE_HEAD),
    ]);

    // Assert
    expect(items.map(readShown)).toStrictEqual([
      {
        id: 'head',
        columns: 2,
        header: undefined,
        rows: [
          'head',
        ],
      },
    ]);
  });

  it.each([
    {
      name: 'they belong to no table',
      hits: [
        createHit('pack', `${TABLE_HEAD}\n| pack | the folder of blocks |`),
        createHit('passport', `${TABLE_HEAD}\n| passport | the card of a block |`),
      ],
    },
    {
      name: 'a page comes between them',
      hits: [
        createRowHit('pack', '| pack | the folder of blocks |'),
        createHit('glossary', 'Glossary', {
          type: 'page',
        }),
        createRowHit('passport', '| passport | the card of a block |'),
      ],
    },
  ])('should not gather rows into one table when $name', ({ hits }) => {
    // Act
    const items = parseSearchItems(hits);

    // Assert
    expect(
      items
        .filter((found) => found.type === 'table')
        .map((table) => table.rows.map((row) => row.id)),
    ).toStrictEqual([
      [
        'pack',
      ],
      [
        'passport',
      ],
    ]);
  });
});
