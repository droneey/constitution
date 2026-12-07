import { afterEach, describe, expect, it } from 'bun:test';

import { DOCS_ROUTE } from '#/shared/constants';

import { buildSiteLayout } from '../repository';
import { createBookFolderFixture } from '../repository/__tests__/book.fixtures';
import { enterRepository } from '../repository/__tests__/repository.fixtures';
import { createSiteModules } from '../site-modules.adapter';

const repository = {
  leave: (): void => undefined,
};

afterEach(() => {
  repository.leave();
});

describe('createSiteModules', () => {
  it("should serve the standard book's pages when given no pages of its own", () => {
    // Arrange
    repository.leave = enterRepository({
      files: createBookFolderFixture('packages/book-standard'),
    }).leave;
    const plugin = createSiteModules();

    // Act
    const markdown = plugin.load('\0site/body/core/_code.md');

    // Assert
    expect(markdown?.split('\n', 1)).toStrictEqual([
      '# Code',
    ]);
  });

  it("should serve the sidebar's layout read from the repository's README when given none of its own", async () => {
    // Arrange
    repository.leave = enterRepository({
      files: {
        'README.md': '## Documentation\n\n### Guides\n\n- [Upgrade](docs/guides/upgrade.md)',
      },
    }).leave;
    const plugin = createSiteModules();

    // Act
    const served = plugin.load('\0site/layout');

    // Assert
    expect(served).toBe(`export default ${JSON.stringify(buildSiteLayout(DOCS_ROUTE))};`);
  });
});
