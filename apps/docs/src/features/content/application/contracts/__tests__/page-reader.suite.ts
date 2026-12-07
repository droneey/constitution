import { describe, expect, it } from 'bun:test';

import { parseAddress } from '../../../__tests__/content.fixtures';
import type { Page } from '../../../domain/page/entities';
import type { Navigation, PageReaderPort } from '../page-reader.port';

interface PageReaderCase {
  readonly navigation: Navigation;
  readonly pages: readonly Page[];
  readonly reader: PageReaderPort;
}

const createSignal = (): AbortSignal => new AbortController().signal;

// Why: one suite for the fake and every adapter, so each answers as the port promises.
export const describePageReader = (
  name: string,
  createCase: () => Promise<PageReaderCase>,
): void => {
  describe(`${name} as a page reader`, () => {
    it('should find every page at its address', async () => {
      // Arrange
      const { pages, reader } = await createCase();

      // Act
      const found = await Promise.all(
        pages.map((page) => reader.find(page.address, createSignal())),
      );

      // Assert
      expect(found).toStrictEqual([
        ...pages,
      ]);
    });

    it('should find no page at an address no page has', async () => {
      // Arrange
      const { reader } = await createCase();

      // Act
      const found = await reader.find(parseAddress('guides/no-such-page'), createSignal());

      // Assert
      expect(found).toBeUndefined();
    });

    it('should read the navigation', async () => {
      // Arrange
      const { navigation, reader } = await createCase();

      // Act
      const read = await reader.readNavigation(createSignal());

      // Assert
      expect(read).toStrictEqual(navigation);
    });
  });
};
