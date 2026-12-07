import { describe, expect, it } from 'bun:test';

import { parseAddress } from '../../../__tests__/content.fixtures';
import type { Page } from '../../../domain/page/entities';
import type { SiteExportPort } from '../site-export.port';

interface SiteExportCase {
  readonly pages: readonly Page[];
  readonly site: SiteExportPort;
}

const createSignal = (): AbortSignal => new AbortController().signal;

// Why: one suite for the fake and every adapter, so each answers as the port promises.
export const describeSiteExport = (
  name: string,
  createCase: () => Promise<SiteExportCase>,
): void => {
  describe(`${name} as a site export`, () => {
    it('should list every page', async () => {
      // Arrange
      const { pages, site } = await createCase();

      // Act
      const listed = await site.listPages(createSignal());

      // Assert
      expect(listed).toStrictEqual(pages);
    });

    it('should head every page in Markdown with its title', async () => {
      // Arrange
      const { pages, site } = await createCase();

      // Act
      const headings = await Promise.all(
        pages.map(async (page) =>
          (await site.findMarkdown(page.address, createSignal()))
            ?.split('\n', 1)[0]
            ?.startsWith(`# ${page.title}`),
        ),
      );

      // Assert
      expect(headings).toStrictEqual(pages.map(() => true));
    });

    it('should find no Markdown at an address no page has', async () => {
      // Arrange
      const { site } = await createCase();

      // Act
      const markdown = await site.findMarkdown(parseAddress('guides/no-such-page'), createSignal());

      // Assert
      expect(markdown).toBeUndefined();
    });

    it('should hold every page in the text for language models', async () => {
      // Arrange
      const { pages, site } = await createCase();

      // Act
      const text = await site.readLlmsText(createSignal());

      // Assert
      expect(pages.filter((page) => !text.includes(`# ${page.title}`))).toStrictEqual([]);
    });

    it('should export the search index as the JSON text of one index', async () => {
      // Arrange
      const { site } = await createCase();

      // Act
      const index = JSON.parse(await site.readSearchIndex(createSignal()));

      // Assert
      expect(typeof index.type).toBe('string');
    });
  });
};
