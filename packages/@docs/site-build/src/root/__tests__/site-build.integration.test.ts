import { describe, expect, it } from 'bun:test';

import { enterRepository } from '#/features/site/__tests__/repository.fixtures';
import { bookFolderFixture } from '#/features/site/infrastructure/model/__tests__/book.fixtures';

import type { SiteBuildSettings } from '../site-build';
import { createSiteModulesPlugin, createSiteSourceConfig } from '../site-build';

const enterSite = (): SiteBuildSettings => {
  const { docsRoute, root, url } = enterRepository({
    ...bookFolderFixture,
    'packages/book-standard/package.json': '{ "version": "1.2.3" }',
  });

  return {
    docsRoute,
    repositoryRoot: root,
    repositoryUrl: url,
  };
};

describe('createSiteModulesPlugin', () => {
  it("should serve the pages of the standard book under the repository's root", () => {
    // Arrange
    const plugin = createSiteModulesPlugin(enterSite());

    // Act
    const markdown = plugin.load('\0@droneey/docs-site-build/modules/body/core/_code.md');

    // Assert
    expect(markdown?.split('\n', 1)).toStrictEqual([
      '# _code',
    ]);
  });

  it("should serve the site under the release of the standard book's package", () => {
    // Arrange
    const plugin = createSiteModulesPlugin(enterSite());

    // Act
    const config = plugin.config();

    // Assert
    expect(config).toStrictEqual({
      base: '/v1.2.3/',
    });
  });
});

describe('createSiteSourceConfig', () => {
  it("should collect the guides of the repository's docs folder", () => {
    // Arrange
    const settings = enterSite();

    // Act
    const { guide } = createSiteSourceConfig(settings);

    // Assert
    expect(guide.docs.dir).toBe(`${settings.repositoryRoot}/docs`);
  });
});
