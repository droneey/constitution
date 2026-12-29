import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import { createStringifier } from 'fumadocs-core/mdx-plugins/stringifier';
import type { Root } from 'mdast';
import { fromMarkdown } from 'mdast-util-from-markdown';
import type { Processor } from 'unified';
import { unified } from 'unified';
import { VFile } from 'vfile';

import { captureFailure } from '#/__tests__/failure.fixtures';

import { createBookTermFixture } from '../../../__tests__/site.fixtures';
import type { ReadPageMarkdownUseCase } from '../../../application/use-cases/queries';
import { SourceFailure } from '../../../domain/source/errors';
import { parseTree, stripPositions } from '../../utils/__tests__/mdast.fixtures';
import type { FindLinkedTerm } from '../find-linked-term';
import { remarkInclude } from '../remark-include';

const targetText = [
  '# Target',
  '> What the target says.',
  "## In a project's own files",
  'See [the other](other.md#part#more), [a deeper one](deeper/other.md), [this one](#local), [a site](https://example.com) and ![a mark](mark.svg).',
  'Levels.',
  '[ref]: other.md',
  '### Levels',
  'Deep.',
  '## Next',
  'Left out.',
  '## ?',
  'Asked.',
].join('\n\n');

const ownFilesRebased = [
  'See [the other](reference/other.md#part#more), [a deeper one](reference/deeper/other.md), [this one](reference/target.md#local), [a site](https://example.com) and ![a mark](reference/mark.svg).',
  'Levels.',
  '[ref]: reference/other.md',
].join('\n\n');

const HOST_OF_SECTION =
  '## Part\n\n[Own files](reference/target.md#in-a-projects-own-files "include")\n\nAfter.';

const HOST_OF_NESTED = '[Inner](nested.md#inner "include")';

const ROOT = '/repository';

const HOST = 'docs/host.md';

const markdowns = new Map(
  Object.entries({
    [join(ROOT, 'docs/a.md')]: '[A](b.md "include")',
    [join(ROOT, 'docs/b.md')]: '# B\n\n[A](a.md "include")',
    [join(ROOT, 'docs/nested.md')]:
      '# Nested\n\n## Inner\n\n[Target](reference/target.md#levels "include")',
    [join(ROOT, 'docs/reference/target.md')]: targetText,
    [join(ROOT, 'docs/words.md')]:
      '# Words\n\n## Unit\n\n[Unit](../book/vocabulary.yaml#unit "include")',
    [join(ROOT, 'book/vocabulary.yaml')]: 'concepts:\n- id: ghost\n  definition: null\n',
    [join(ROOT, 'docs/self.md')]: '# Self\n\n## Part\n\n[Part](#part "include")',
  }),
);

const readPageMarkdown: ReadPageMarkdownUseCase = (file) => markdowns.get(file);

const TERM_URL = '../book/vocabulary.yaml#unit';

const UNDEFINED_TERM_URL = '../book/vocabulary.yaml#ghost';

const HOST_OF_NESTED_TERM = '[Unit](words.md#unit "include")';

const HOST_OF_TERM = '## Unit\n\n[Unit](../book/vocabulary.yaml#unit "include")\n\nAfter.';

const definitions = new Map([
  [
    `${join(ROOT, HOST)} ${TERM_URL}`,
    'A **unit** is a folder.',
  ],
  [
    `${join(ROOT, 'docs/words.md')} ${TERM_URL}`,
    'A **unit** is a folder.',
  ],
  [
    `${join(ROOT, HOST)} ${UNDEFINED_TERM_URL}`,
    '',
  ],
]);

const findLinkedTerm: FindLinkedTerm = (from, url) => {
  const definition = definitions.get(`${from} ${url}`);

  return definition === undefined
    ? undefined
    : createBookTermFixture({
        definition,
      });
};

// Why: the site's processor parses with its own syntax extensions;
// this one, as plainly as the fixtures' trees.
const parser = unified().use(function parseMarkdown(this: Processor) {
  this.parser = (document): Root => fromMarkdown(document);
});

const include = (host: string, path: string | undefined): Root => {
  const tree = parseTree(host);

  remarkInclude.call(parser, {
    findLinkedTerm,
    readPageMarkdown,
  })(
    tree,
    new VFile({
      path: path === undefined ? undefined : join(ROOT, path),
    }),
  );

  return stripPositions(tree);
};

describe('remarkInclude', () => {
  it.each([
    {
      condition: 'the link names a section, under a heading of its depth',
      expected: [
        '## Part',
        ownFilesRebased,
        '### Levels',
        'Deep.',
        'After.',
      ],
      host: HOST_OF_SECTION,
    },
    {
      condition: 'the link names a whole file, under a deeper heading',
      expected: [
        '### Deep',
        "#### In a project's own files",
        ownFilesRebased,
        '##### Levels',
        'Deep.',
        '#### Next',
        'Left out.',
        '#### ?',
        'Asked.',
      ],
      host: '### Deep\n\n[Target](reference/target.md "include")',
    },
    {
      condition: 'the link stands so deep that a heading would go past the deepest',
      expected: [
        '##### Deeper',
        "###### In a project's own files",
        ownFilesRebased,
        '###### Levels',
        'Deep.',
        '###### Next',
        'Left out.',
        '###### ?',
        'Asked.',
      ],
      host: '##### Deeper\n\n[Target](reference/target.md "include")',
    },
    {
      condition: 'the link stands under no heading',
      expected: [
        'Deep.',
      ],
      host: '[Levels](reference/target.md#levels "include")',
    },
    {
      condition: 'the included file includes another in its turn',
      expected: [
        'Deep.',
      ],
      host: HOST_OF_NESTED,
    },
    {
      condition: "the link names a term, whose text is the term's definition",
      expected: [
        '## Unit',
        'A **unit** is a folder.',
        'After.',
      ],
      host: HOST_OF_TERM,
    },
    {
      condition: 'the included section includes a term in its turn',
      expected: [
        'A **unit** is a folder.',
      ],
      host: HOST_OF_NESTED_TERM,
    },
  ])('should put the linked text in its place when $condition', ({ expected, host }) => {
    // Act
    const tree = include(host, HOST);

    // Assert
    expect(tree).toStrictEqual(parseTree(expected.join('\n\n')));
  });

  it.each([
    {
      condition: 'the link names a section',
      expected: [
        '## Part',
        'See [the other](other.md#part#more), [a deeper one](deeper/other.md), [this one](#local), [a site](https://example.com) and ![a mark](mark.svg).',
        'Levels.',
        '[ref]: other.md',
        '### Levels',
        'Deep.',
        'After.',
      ],
      host: HOST_OF_SECTION,
    },
    {
      condition: 'the included file includes another in its turn',
      expected: [
        'Deep.',
      ],
      host: HOST_OF_NESTED,
    },
    {
      condition: "the link names a term, whose source is the term's definition",
      expected: [
        '## Unit',
        'A **unit** is a folder.',
        'After.',
      ],
      host: HOST_OF_TERM,
    },
    {
      condition: 'the included section includes a term in its turn',
      expected: [
        'A **unit** is a folder.',
      ],
      host: HOST_OF_NESTED_TERM,
    },
  ])(
    'should put the linked source in its place in the text for language models when $condition',
    ({ expected, host }) => {
      // Arrange
      const file = new VFile({
        path: join(ROOT, HOST),
        value: host,
      });
      const tree = fromMarkdown(host);

      // Act
      remarkInclude.call(parser, {
        findLinkedTerm,
        readPageMarkdown,
      })(tree, file);

      // Assert
      expect(createStringifier(file).stringify(tree)).toBe(expected.join('\n\n'));
    },
  );

  it.each([
    {
      condition: 'its title is not the include mark',
      host: '[Target](reference/target.md "see")',
    },
    {
      condition: 'its paragraph holds more than the link',
      host: '[Target](reference/target.md "include") and more.',
    },
    {
      condition: 'it is an image',
      host: '![Target](reference/target.md "include")',
    },
  ])('should leave a link as it is when $condition', ({ host }) => {
    // Act
    const tree = include(host, HOST);

    // Assert
    expect(tree).toStrictEqual(parseTree(host));
  });

  it('should leave the text as it is when the file has no path', () => {
    // Act
    const tree = include('[Target](reference/target.md "include")', undefined);

    // Assert
    expect(tree).toStrictEqual(parseTree('[Target](reference/target.md "include")'));
  });

  it.each([
    {
      condition: 'the linked file is missing',
      details: {
        anchor: '',
        path: join(ROOT, 'docs/reference/missing.md'),
      },
      host: '[Missing](reference/missing.md "include")',
    },
    {
      condition: 'the linked term has no definition',
      details: {
        anchor: 'ghost',
        path: join(ROOT, 'book/vocabulary.yaml'),
      },
      host: `[Ghost](${UNDEFINED_TERM_URL} "include")`,
    },
    {
      condition: 'the linked file has no heading of the anchor',
      details: {
        anchor: 'missing',
        path: join(ROOT, 'docs/reference/target.md'),
      },
      host: '[Missing](reference/target.md#missing "include")',
    },
    {
      condition: 'the anchor goes on past a heading of the linked file',
      details: {
        anchor: 'levels#missing',
        path: join(ROOT, 'docs/reference/target.md'),
      },
      host: '[Missing](reference/target.md#levels#missing "include")',
    },
  ])('should fail, naming the link, when $condition', ({ details, host }) => {
    // Act
    const failure = captureFailure(() => include(host, HOST));

    // Assert
    expect(failure).toStrictEqual({
      cause: undefined,
      code: SourceFailure.IncludeUnresolved,
      details,
    });
  });

  it.each([
    {
      chain: [
        'docs/host.md',
        'docs/a.md',
        'docs/b.md',
        'docs/a.md',
      ],
      condition: 'two files include each other',
      host: '[A](a.md "include")',
      path: 'docs/host.md',
    },
    {
      chain: [
        'docs/self.md',
        'docs/self.md',
      ],
      condition: 'a file includes a section of its own',
      host: '# Self\n\n## Part\n\n[Part](#part "include")',
      path: 'docs/self.md',
    },
  ])('should fail, naming the files in turn, when $condition', ({ chain, host, path }) => {
    // Act
    const failure = captureFailure(() => include(host, path));

    // Assert
    expect(failure).toStrictEqual({
      cause: undefined,
      code: SourceFailure.IncludeCycle,
      details: {
        paths: chain.map((each) => join(ROOT, each)),
      },
    });
  });
});
