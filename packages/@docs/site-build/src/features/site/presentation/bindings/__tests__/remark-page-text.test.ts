import { describe, expect, it } from 'bun:test';

import { createStringifier } from 'fumadocs-core/mdx-plugins/stringifier';
import type { Root } from 'mdast';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { VFile } from 'vfile';

import { createBookTermFixture } from '../../../__tests__/site.fixtures';
import {
  remarkDiagrams,
  remarkDropHtml,
  remarkDropTitle,
  remarkRelease,
  remarkSections,
  remarkTerms,
} from '../../utils';
import type { FindLinkedTerm } from '../find-linked-term';
import { remarkPageText } from '../remark-page-text';
import { remarkRepoLinks } from '../remark-repo-links';

type Plugin = (tree: Root, file: VFile) => void;

const findLinkedTerm: FindLinkedTerm = () => undefined;

const readText = (markdown: string, plugins: readonly Plugin[]): string => {
  const file = new VFile({
    path: '/repository/docs/page.md',
    value: markdown,
  });
  const tree = fromMarkdown(markdown);

  for (const plugin of [
    ...plugins,
    remarkPageText(),
  ]) {
    plugin(tree, file);
  }

  return createStringifier(file).stringify(tree);
};

describe('the text of a page for language models', () => {
  it.each([
    {
      condition: 'its title and summary are dropped',
      expected: 'Body.',
      markdown: '# Title\n\n> Summary.\n\nBody.\n',
      plugins: [
        remarkDropTitle(),
      ],
    },
    {
      condition: 'one section is kept',
      expected: '- **Unit** — a folder.\n\n### More\n\nHere.',
      markdown:
        '# Project\n\nIntro.\n\n## Glossary\n\n- **Unit** — a folder.\n\n### More\n\nHere.\n\n## Notes\n\nLeft out.\n',
      plugins: [
        remarkSections({
          keep: 'Glossary',
        }),
      ],
    },
    {
      condition: 'its HTML is dropped',
      expected: '## Licence  terms\n\nIntro.\n\n## Why',
      markdown:
        '<p>Banner</p>\n\n## <img src="a.svg"> Licence  terms\n\nIntro.\n\n## Why <img src="a.svg">\n',
      plugins: [
        remarkDropHtml(),
      ],
    },
    {
      condition: 'its HTML is dropped and a heading written by its underline holds a hash',
      expected: 'C#  API\n===',
      markdown: 'C#  API\n===\n',
      plugins: [
        remarkDropHtml(),
      ],
    },
    {
      condition: 'its links hold escapes, and a title of two lines',
      expected: 'See [it][a\\]b].\n\n[a\\]b]: /docs/c "A \\"c\\" \\\\ d\ne"\n\n[$&]: /docs/$&',
      markdown: 'See [it][a\\]b].\n\n[a\\]b]: c.md "A \\"c\\" \\\\ d\ne"\n\n[$&]: $&.md\n',
      plugins: [
        remarkRepoLinks({
          findLinkedTerm,
          resolveRepositoryLink: (_from, url) => `/docs/${url.replace('.md', '')}`,
        }),
      ],
    },
    {
      condition: 'its links lead to the site',
      expected:
        'See [**here**](/docs/a#b "A [b]"), [![mark](m.svg)](/docs/c), [it][ref] and [out](https://example.com/a_(b) (so)).\n\n[ref]: /docs/c "A [c]"',
      markdown:
        'See [**here**](a.md#b "A [b]"), [![mark](m.svg)](c.md), [it][ref] and [out](https://example.com/a_(b) (so)).\n\n[ref]:  c.md (A [c])\n',
      plugins: [
        remarkRepoLinks({
          findLinkedTerm,
          resolveRepositoryLink: (_from, url) =>
            new Map([
              [
                'a.md#b',
                '/docs/a#b',
              ],
              [
                'c.md',
                '/docs/c',
              ],
              [
                'm.svg',
                '/docs/m.svg',
              ],
            ]).get(url),
        }),
      ],
    },
    {
      condition: 'its code names the release',
      expected: '1. Pin `1.2.3`:\n\n   ```toml\n   version = "1.2.3"\n   ```',
      markdown: '1. Pin `<version>`:\n\n   ```toml\n   version = "<version>"\n   ```\n',
      plugins: [
        remarkRelease({
          version: '1.2.3',
        }),
      ],
    },
    {
      condition: 'its block of terms is set as the table',
      expected:
        'Before.\n\n| Term | Also | Kind of | Place | Definition |\n| --- | --- | --- | --- | --- |\n| [unit](/docs/core:code#unit) | part, piece | folder | `core:code` | A **unit** is `a \\| b`. |\n\nAfter.',
      markdown: 'Before.\n\n```terms\nThe table.\n```\n\nAfter.\n',
      plugins: [
        remarkTerms({
          terms: [
            createBookTermFixture({
              admitted: [
                'part',
                'piece',
              ],
              definition: 'A **unit** is `a | b`.',
            }),
          ],
        }),
      ],
    },
    {
      condition: 'its links lead to the site and stand above a table whose definitions hold links',
      expected:
        'See [the format](/docs/format).\n\n| Term | Also | Kind of | Place | Definition |\n| --- | --- | --- | --- | --- |\n| [unit](/docs/core:code#unit) |  | folder | `core:code` | A [unit](/docs/x) is `code`. |',
      markdown: 'See [the format](format.md).\n\n```terms\nThe table.\n```\n',
      plugins: [
        remarkTerms({
          terms: [
            createBookTermFixture({
              definition: 'A [unit](/docs/x) is `code`.',
            }),
          ],
        }),
        remarkRepoLinks({
          findLinkedTerm,
          resolveRepositoryLink: (_from, url) => (url === 'format.md' ? '/docs/format' : undefined),
        }),
        remarkRelease({
          version: '1.2.3',
        }),
      ],
    },
    {
      condition: 'its diagram is drawn, which the text keeps as it is written',
      expected: '```mermaid\nflowchart LR\n  a["A"] --> b["B"]\n```',
      // biome-ignore lint/security/noSecrets: a chart, no secret
      markdown: '```mermaid\nflowchart LR\n  a["A"] --> b["B"]\n```\n',
      plugins: [
        remarkDiagrams(),
      ],
    },
  ])('should say what the page shows when $condition', ({ expected, markdown, plugins }) => {
    // Act
    const text = readText(markdown, plugins);

    // Assert
    expect(text).toBe(expected);
  });
});
