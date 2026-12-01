import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { afterAll, describe, expect, it } from 'bun:test';

import { z } from 'zod';

import { bookModules } from '../book-modules.adapter';
import type { BookPage } from '../repository';

const pagesFixture: readonly BookPage[] = [
  {
    description: 'The chapter every program holds: 1 rule.',
    markdown: '# Core\n\n> The chapter every program holds: 1 rule.\n',
    path: 'core/index.md',
    slugs: [
      'core',
    ],
    title: 'Core',
  },
  {
    description: 'The code slice of core: 1 rule.',
    markdown: '# Code\n\n> The code slice of core: 1 rule.\n\n### name-says-what\n',
    path: 'core/_code.md',
    slugs: [
      'core:code',
    ],
    title: 'Code',
  },
];

const modulesFolder = mkdtempSync(join(tmpdir(), 'book-modules-'));

afterAll(() => {
  rmSync(modulesFolder, {
    force: true,
    recursive: true,
  });
});

// Why: a served module is imported from a file of its own, which is never the module of a body it names.
const exportedOf = async (name: string, code: string | undefined): Promise<unknown> => {
  const file = join(modulesFolder, `${name}.mjs`);

  writeFileSync(file, code ?? '');

  return (await import(pathToFileURL(file).href)).default;
};

const importedBy = (loader: unknown): string =>
  /import\("(?<module>[^"]+)"\)/u.exec(String(loader))?.groups?.module ?? '';

const bodyModuleModel = z.unknown().transform(importedBy);

const pagesModel = z.array(
  z.object({
    body: bodyModuleModel,
    description: z.string(),
    markdown: z.string(),
    path: z.string(),
    slugs: z.array(z.string()).readonly(),
    title: z.string(),
  }),
);

const bodiesModel = z.record(z.string(), bodyModuleModel);

describe('bookModules', () => {
  it.each([
    {
      condition: "the book's pages",
      expected: '\0virtual:book/pages',
      id: 'virtual:book/pages',
    },
    {
      condition: "the book's bodies",
      expected: '\0virtual:book/bodies',
      id: 'virtual:book/bodies',
    },
    {
      condition: "a page's body",
      expected: '\0virtual:book/body/core/_code.md',
      id: 'virtual:book/body/core/_code.md',
    },
    {
      condition: 'a file of the site',
      expected: undefined,
      id: '/site/src/root/wiring.ts',
    },
  ])(
    'should resolve the module as one no file holds only when it names $condition',
    ({ expected, id }) => {
      // Arrange
      const plugin = bookModules(() => pagesFixture);

      // Act
      const resolved = plugin.resolveId(id);

      // Assert
      expect(resolved).toBe(expected);
    },
  );

  it("should serve each page's address, title, description and Markdown, with the module of its body", async () => {
    // Arrange
    const plugin = bookModules(() => pagesFixture);

    // Act
    const pages = pagesModel.parse(await exportedOf('pages', plugin.load('\0virtual:book/pages')));

    // Assert
    expect(pages).toStrictEqual(
      pagesFixture.map((page) => ({
        ...page,
        body: `virtual:book/body/${page.path}`,
      })),
    );
  });

  it("should serve the module of each page's body by the page's path", async () => {
    // Arrange
    const plugin = bookModules(() => pagesFixture);

    // Act
    const bodies = bodiesModel.parse(
      await exportedOf('bodies', plugin.load('\0virtual:book/bodies')),
    );

    // Assert
    expect(bodies).toStrictEqual({
      './core/_code.md': 'virtual:book/body/core/_code.md',
      './core/index.md': 'virtual:book/body/core/index.md',
    });
  });

  it.each([
    {
      condition: "a page's body",
      expected: pagesFixture[1]?.markdown,
      id: '\0virtual:book/body/core/_code.md',
    },
    {
      condition: 'no page of the book',
      expected: undefined,
      id: '\0virtual:book/body/core/_names.md',
    },
  ])('should serve the Markdown of the page when the module is $condition', ({ expected, id }) => {
    // Arrange
    const plugin = bookModules(() => pagesFixture);

    // Act
    const markdown = plugin.load(id);

    // Assert
    expect(markdown).toBe(expected);
  });

  it('should build the pages once however many modules are served', () => {
    // Arrange
    let builds = 0;
    const plugin = bookModules(() => {
      builds += 1;

      return pagesFixture;
    });

    // Act
    plugin.load('\0virtual:book/pages');
    plugin.load('\0virtual:book/bodies');
    plugin.load('\0virtual:book/body/core/_code.md');

    // Assert
    expect(builds).toBe(1);
  });
});
