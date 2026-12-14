import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { afterAll, describe, expect, it } from 'bun:test';

import { z } from 'zod';

import type { ListBookPagesUseCase } from '../../../application/use-cases/queries';
import type { SiteLayout } from '../../../domain/layout/types';
import type { BookPage } from '../../../domain/page/types';
import { createSiteModules } from '../site-modules';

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

const layoutFixture: SiteLayout = {
  documents: {
    'DECISIONS.md': 'decisions',
  },
  folders: [
    {
      data: {
        pages: [
          'index',
        ],
        title: 'Constitution',
      },
      path: 'meta.json',
      type: 'meta',
    },
  ],
  glossary: 'glossary',
  quickStart: 'quick-start',
};

const createPlugin = (listBookPages: ListBookPagesUseCase = () => pagesFixture) =>
  createSiteModules({
    listBookPages,
    readRelease: () => '1.2.3',
    readSiteLayout: () => layoutFixture,
  });

const modulesFolder = mkdtempSync(join(tmpdir(), 'site-modules-'));

afterAll(() => {
  rmSync(modulesFolder, {
    force: true,
    recursive: true,
  });
});

// Why: a served module is imported from a file of its own,
// which is never the module of a body it names.
const loadExported = async (name: string, code: string | undefined): Promise<unknown> => {
  const file = join(modulesFolder, `${name}.mjs`);

  writeFileSync(file, code ?? '');

  return (await import(pathToFileURL(file).href))[name];
};

const readImportedModule = (loader: unknown): string =>
  /import\("(?<module>[^"]+)"\)/u.exec(String(loader))?.groups?.module ?? '';

const bodyModuleModel = z.unknown().transform(readImportedModule);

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

describe('createSiteModules', () => {
  it.each([
    {
      condition: "the book's pages",
      expected: '\0@droneey/docs-site-build/modules/pages',
      id: '@droneey/docs-site-build/modules/pages',
    },
    {
      condition: "the book's bodies",
      expected: '\0@droneey/docs-site-build/modules/bodies',
      id: '@droneey/docs-site-build/modules/bodies',
    },
    {
      condition: "a page's body",
      expected: '\0@droneey/docs-site-build/modules/body/core/_code.md',
      id: '@droneey/docs-site-build/modules/body/core/_code.md',
    },
    {
      condition: "the sidebar's layout",
      expected: '\0@droneey/docs-site-build/modules/layout',
      id: '@droneey/docs-site-build/modules/layout',
    },
    {
      condition: 'another import of the site',
      expected: undefined,
      id: '@droneey/docs-site-build/modules/names',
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
      const plugin = createPlugin();

      // Act
      const resolved = plugin.resolveId(id);

      // Assert
      expect(resolved).toBe(expected);
    },
  );

  it("should serve each page's address, title, description and Markdown, with the module of its body", async () => {
    // Arrange
    const plugin = createPlugin();

    // Act
    const pages = pagesModel.parse(
      await loadExported('pages', plugin.load('\0@droneey/docs-site-build/modules/pages')),
    );

    // Assert
    expect(pages).toStrictEqual(
      pagesFixture.map((page) => ({
        ...page,
        body: `@droneey/docs-site-build/modules/body/${page.path}`,
      })),
    );
  });

  it("should serve the module of each page's body by the page's path", async () => {
    // Arrange
    const plugin = createPlugin();

    // Act
    const bodies = bodiesModel.parse(
      await loadExported('bodies', plugin.load('\0@droneey/docs-site-build/modules/bodies')),
    );

    // Assert
    expect(bodies).toStrictEqual({
      './core/_code.md': '@droneey/docs-site-build/modules/body/core/_code.md',
      './core/index.md': '@droneey/docs-site-build/modules/body/core/index.md',
    });
  });

  it("should serve the sidebar's layout", async () => {
    // Arrange
    const plugin = createPlugin();

    // Act
    const layout = await loadExported(
      'layout',
      plugin.load('\0@droneey/docs-site-build/modules/layout'),
    );

    // Assert
    expect(layout).toStrictEqual(layoutFixture);
  });

  it("should serve the site under the standard book's release", () => {
    // Arrange
    const plugin = createPlugin();

    // Act
    const config = plugin.config();

    // Assert
    expect(config).toStrictEqual({
      base: '/v1.2.3/',
    });
  });

  it('should run before the resolver, which would take its modules for the files of their declarations', () => {
    // Act
    const { enforce } = createPlugin();

    // Assert
    expect(enforce).toBe('pre');
  });

  it.each([
    {
      condition: "a page's body",
      expected: pagesFixture[1]?.markdown,
      id: '\0@droneey/docs-site-build/modules/body/core/_code.md',
    },
    {
      condition: 'no page of the book',
      expected: undefined,
      id: '\0@droneey/docs-site-build/modules/body/core/_names.md',
    },
  ])('should serve the Markdown of the page when the module is $condition', ({ expected, id }) => {
    // Arrange
    const plugin = createPlugin();

    // Act
    const markdown = plugin.load(id);

    // Assert
    expect(markdown).toBe(expected);
  });

  it('should build the pages once however many modules are served', () => {
    // Arrange
    let builds = 0;
    const plugin = createPlugin(() => {
      builds += 1;

      return pagesFixture;
    });

    // Act
    plugin.load('\0@droneey/docs-site-build/modules/pages');
    plugin.load('\0@droneey/docs-site-build/modules/bodies');
    plugin.load('\0@droneey/docs-site-build/modules/body/core/_code.md');

    // Assert
    expect(builds).toBe(1);
  });
});
