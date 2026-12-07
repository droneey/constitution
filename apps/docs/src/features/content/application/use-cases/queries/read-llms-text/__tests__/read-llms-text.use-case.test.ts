import { describe, expect, it } from 'bun:test';

import { createPagesFixture } from '../../../../../__tests__/content.fixtures';
import { createSiteExportFake } from '../../../../contracts/__tests__/site-export.fake';
import { createReadLlmsText } from '../read-llms-text.use-case';

describe('createReadLlmsText', () => {
  it('should read the full text for language models, under the caller’s signal', async () => {
    // Arrange
    const reader = createSiteExportFake(createPagesFixture());
    const { signal } = new AbortController();

    // Act
    const found = await createReadLlmsText(reader)(signal);

    // Assert
    expect({
      found,
      signals: reader.signals,
    }).toStrictEqual({
      found:
        '# Overview\n\nThe rules a repository is built by.\n\n# Write a book\n\nHow a project adds blocks of its own.',
      signals: [
        signal,
      ],
    });
  });
});
