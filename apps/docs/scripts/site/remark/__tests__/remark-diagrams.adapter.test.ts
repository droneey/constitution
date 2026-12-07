import { describe, expect, it } from 'bun:test';

import { readGolden } from '#/__tests__/golden.fixtures';

import { remarkDiagrams } from '../remark-diagrams.adapter';
import type { MarkdownVariant } from './html.fixtures';
import { renderHtmlVariants } from './html.fixtures';
import { parseTree } from './mdast.fixtures';

describe('remarkDiagrams', () => {
  it('should draw a Mermaid block as the figure of its SVG the golden file shows', async () => {
    // Arrange
    const variants = {
      'a flowchart in a quote': {
        markdown: '> ```mermaid\n> flowchart LR\n>   A[Rule] --> B[Block]\n> ```',
        plugins: [
          remarkDiagrams,
        ],
      },
    } satisfies Readonly<Record<string, MarkdownVariant>>;

    // Act
    const html = renderHtmlVariants(variants);

    // Assert
    // Why: in a text file, as Biome lints HTML and the SVG beautiful-mermaid draws trips its rules.
    expect(html).toBe(
      await readGolden(new URL('remark-diagrams.adapter.golden.txt', import.meta.url), html),
    );
  });

  it('should leave a block of code when it is not Mermaid', () => {
    // Arrange
    const tree = parseTree('```ts\nconst a = 1;\n```');

    // Act
    remarkDiagrams()(tree);

    // Assert
    expect(tree).toStrictEqual(parseTree('```ts\nconst a = 1;\n```'));
  });
});
