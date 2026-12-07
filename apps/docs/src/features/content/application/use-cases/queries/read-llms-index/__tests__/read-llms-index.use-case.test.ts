import { describe, expect, it } from 'bun:test';

import { createPagesFixture } from '../../../../../__tests__/content.fixtures';
import { createSiteExportFake } from '../../../../contracts/__tests__/site-export.fake';
import { createReadLlmsIndex } from '../read-llms-index.use-case';

describe('createReadLlmsIndex', () => {
  it('should read the index for language models, under the caller’s signal', async () => {
    // Arrange
    const reader = createSiteExportFake(createPagesFixture());
    const { signal } = new AbortController();

    // Act
    const found = await createReadLlmsIndex(reader)(signal);

    // Assert
    expect({
      found,
      signals: reader.signals,
    }).toStrictEqual({
      found: '- Overview\n- Write a book',
      signals: [
        signal,
      ],
    });
  });
});
