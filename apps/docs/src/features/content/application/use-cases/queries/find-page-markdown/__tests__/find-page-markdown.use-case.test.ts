import { describe, expect, it } from 'bun:test';

import { createPagesFixture, parseAddress } from '../../../../../__tests__/content.fixtures';
import { createSiteExportFake } from '../../../../contracts/__tests__/site-export.fake';
import { createFindPageMarkdown } from '../find-page-markdown.use-case';

describe('createFindPageMarkdown', () => {
  it('should find the Markdown of the page at the address, under the caller’s signal', async () => {
    // Arrange
    const reader = createSiteExportFake(createPagesFixture());
    const { signal } = new AbortController();

    // Act
    const found = await createFindPageMarkdown(reader)(parseAddress('guides/write-a-book'), signal);

    // Assert
    expect({
      found,
      signals: reader.signals,
    }).toStrictEqual({
      found: '# Write a book\n\nHow a project adds blocks of its own.',
      signals: [
        signal,
      ],
    });
  });
});
