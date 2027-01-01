import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { describe, expect, it } from 'bun:test';

import { z } from 'zod';

import { layTempFolder } from '#/__tests__/temp-folder.fixtures';

import { createBookPageFixture, emptyLayoutFixture } from '../../../__tests__/site.fixtures';
import type { ListBookPagesUseCase } from '../../../application/use-cases/queries';
import { createSiteModules } from '../site-modules';

const pages = [
  createBookPageFixture({
    markdown: '# Core\n\n> The chapter every program holds: 1 rule.\n',
    path: 'core/index.md',
  }),
  createBookPageFixture(),
];

const siteLayout = {
  ...emptyLayoutFixture,
  documents: {
    'DECISIONS.md': 'decisions',
  },
};

const createPlugin = (listBookPages: ListBookPagesUseCase = () => pages) =>
  createSiteModules({
    listBookPages,
    readRelease: () => '1.2.3',
    readSiteLayout: () => siteLayout,
  });

// Why: a served module is imported from a file of its own,
// which is never the module of a body it names.
const loadExported = async (name: string, code: string | undefined): Promise<unknown> => {
  const file = join(layTempFolder(), `${name}.mjs`);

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
    'pages',
    'bodies',
    'body/core/_code.md',
    'layout',
  ])('should resolve the module of %s as one no file holds', (name) => {
    // Arrange
    const plugin = createPlugin();

    // Act
    const resolved = plugin.resolveId(`@droneey/docs-site-build/modules/${name}`);

    // Assert
    expect(resolved).toBe(`\0@droneey/docs-site-build/modules/${name}`);
  });

  it.each([
    '@droneey/docs-site-build/modules/names',
    '/site/src/root/wiring.ts',
  ])('should leave %s to the other resolvers', (id) => {
    // Arrange
    const plugin = createPlugin();

    // Act
    const resolved = plugin.resolveId(id);

    // Assert
    expect(resolved).toBeUndefined();
  });

  it("should serve each page's address, title, description and Markdown, with the module of its body", async () => {
    // Arrange
    const plugin = createPlugin();

    // Act
    const served = pagesModel.parse(
      await loadExported('pages', plugin.load('\0@droneey/docs-site-build/modules/pages')),
    );

    // Assert
    expect(served).toStrictEqual(
      pages.map((page) => ({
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
    expect(layout).toStrictEqual(siteLayout);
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
      expected: createBookPageFixture().markdown,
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

  it('should read no page when the module is of another plugin', () => {
    // Arrange
    let builds = 0;
    const plugin = createPlugin(() => {
      builds += 1;

      return pages;
    });

    // Act
    const served = plugin.load('\0other-plugin/module');

    // Assert
    expect({
      builds,
      served,
    }).toStrictEqual({
      builds: 0,
      served: undefined,
    });
  });

  it('should build the pages once however many modules are served', () => {
    // Arrange
    let builds = 0;
    const plugin = createPlugin(() => {
      builds += 1;

      return pages;
    });

    // Act
    plugin.load('\0@droneey/docs-site-build/modules/pages');
    plugin.load('\0@droneey/docs-site-build/modules/bodies');
    plugin.load('\0@droneey/docs-site-build/modules/body/core/_code.md');

    // Assert
    expect(builds).toBe(1);
  });
});
