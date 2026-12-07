import { describe, expect, it } from 'bun:test';

import { createPagesFixture } from '../../../../../__tests__/content.fixtures';
import { createSiteExportFake } from '../../../../contracts/__tests__/site-export.fake';
import { createListPages } from '../list-pages.use-case';

describe('createListPages', () => {
  it('should list every page the site exports, under the caller’s signal', async () => {
    // Arrange
    const reader = createSiteExportFake(createPagesFixture());
    const { signal } = new AbortController();

    // Act
    const found = await createListPages(reader)(signal);

    // Assert
    expect({
      found,
      signals: reader.signals,
    }).toStrictEqual({
      found: createPagesFixture(),
      signals: [
        signal,
      ],
    });
  });
});
