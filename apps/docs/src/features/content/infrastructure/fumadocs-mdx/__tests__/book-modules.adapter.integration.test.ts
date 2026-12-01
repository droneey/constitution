import { afterEach, describe, expect, it } from 'bun:test';

import { bookModules } from '../book-modules.adapter';
import { bookFolderFixture } from '../repository/__tests__/book.fixtures';
import { enterRepository } from '../repository/__tests__/repository.fixtures';

const repository = {
  leave: (): void => undefined,
};

afterEach(() => {
  repository.leave();
});

describe('bookModules', () => {
  it("should serve the standard book's pages when given no pages of its own", () => {
    // Arrange
    repository.leave = enterRepository({
      files: bookFolderFixture('packages/book-standard'),
    }).leave;
    const plugin = bookModules();

    // Act
    const markdown = plugin.load('\0virtual:book/body/core/_code.md');

    // Assert
    expect(markdown?.split('\n', 1)).toStrictEqual([
      '# Code',
    ]);
  });
});
