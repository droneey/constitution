import { describe, expect, it } from 'bun:test';

import { createPagesFixture } from '../../../../../__tests__/content.fixtures';
import { createSiteExportFake } from '../../../../contracts/__tests__/site-export.fake';
import { createReadSearchIndex } from '../read-search-index.use-case';

describe('createReadSearchIndex', () => {
  it('should read the search index as JSON text, under the caller’s signal', async () => {
    // Arrange
    const reader = createSiteExportFake(createPagesFixture());
    const { signal } = new AbortController();

    // Act
    const found = await createReadSearchIndex(reader)(signal);

    // Assert
    expect({
      found,
      signals: reader.signals,
    }).toStrictEqual({
      found: '{"type":"advanced"}',
      signals: [
        signal,
      ],
    });
  });
});
