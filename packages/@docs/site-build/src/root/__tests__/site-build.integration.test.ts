import { describe, expect, it } from 'bun:test';

import { enterRepository } from '#/features/site/__tests__/repository.fixtures';
import { createBookFolderFixture } from '#/features/site/infrastructure/model/__tests__/book.fixtures';

import { createSiteModulesPlugin, createSiteSourceConfig } from '../site-build';

describe('createSiteModulesPlugin', () => {
  it("should serve the pages of the standard book under the repository's root", () => {
    // Arrange
    const { repository } = enterRepository({
      files: createBookFolderFixture('packages/book-standard'),
    });
    const plugin = createSiteModulesPlugin({
      docsRoute: repository.docsRoute,
      repositoryRoot: repository.root,
      repositoryUrl: repository.url,
    });

    // Act
    const markdown = plugin.load('\0@droneey/docs-site-build/modules/body/core/_code.md');

    // Assert
    expect(markdown?.split('\n', 1)).toStrictEqual([
      '# Code',
    ]);
  });

  it("should serve the site under the release of the standard book's package", () => {
    // Arrange
    const { repository } = enterRepository({
      files: {
        'packages/book-standard/package.json': '{ "version": "1.2.3" }',
      },
    });
    const plugin = createSiteModulesPlugin({
      docsRoute: repository.docsRoute,
      repositoryRoot: repository.root,
      repositoryUrl: repository.url,
    });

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
    const { repository } = enterRepository({
      files: {
        ...createBookFolderFixture('packages/book-standard'),
        'packages/book-standard/package.json': '{ "version": "1.2.3" }',
      },
    });

    // Act
    const { guide } = createSiteSourceConfig({
      docsRoute: repository.docsRoute,
      repositoryRoot: repository.root,
      repositoryUrl: repository.url,
    });

    // Assert
    expect(guide.docs.dir).toBe(`${repository.root}/docs`);
  });
});
