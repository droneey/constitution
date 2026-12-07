import { describe, expect, it } from 'bun:test';

import type { CompiledMDXProperties } from 'fumadocs-mdx';
import { renderToString } from 'react-dom/server';

import { createMdxBodies } from '../mdx-bodies';

const createCompiledPage = (title: string): CompiledMDXProperties => ({
  default: () => <h1>{title}</h1>,
  frontmatter: {},
  structuredData: {
    contents: [],
    headings: [],
  },
  toc: [
    {
      depth: 2,
      title,
      url: `#${title.toLowerCase()}`,
    },
  ],
});

const bodies = createMdxBodies({
  blocks: {
    raw: {
      './core/core.md': () => Promise.resolve(createCompiledPage('Core')),
    },
  },
});

const awaitFailure = (load: Promise<unknown>): Promise<unknown> =>
  load.then(
    () => undefined,
    (error: unknown) => (error instanceof Error ? error.name : error),
  );

describe('createMdxBodies', () => {
  it('should load the body and its headings the collection holds at the path', async () => {
    // Act
    const { Body, toc } = await bodies.load('blocks', 'core/core.md');

    // Assert
    expect({
      markup: renderToString(<Body />),
      toc,
    }).toStrictEqual({
      markup: '<h1>Core</h1>',
      toc: [
        {
          depth: 2,
          title: 'Core',
          url: '#core',
        },
      ],
    });
  });

  it.each([
    {
      collection: 'guide',
      condition: 'the collection is unknown',
      path: 'core/core.md',
    },
    {
      collection: 'blocks',
      condition: 'the collection has no file at the path',
      path: 'core/names.md',
    },
    {
      collection: 'toString',
      condition: 'the collection is named after a property every object inherits',
      path: 'core/core.md',
    },
  ])('should fail as a defect when $condition', async ({ collection, path }) => {
    // Act
    const failure = await awaitFailure(bodies.load(collection, path));

    // Assert
    expect(failure).toBe('RangeError');
  });
});
