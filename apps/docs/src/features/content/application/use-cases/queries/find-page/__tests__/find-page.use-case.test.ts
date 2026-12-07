import { describe, expect, it } from 'bun:test';

import {
  createNavigationFixture,
  createPageFixture,
  createPagesFixture,
  parseAddress,
} from '../../../../../__tests__/content.fixtures';
import { createPageReaderFake } from '../../../../contracts/__tests__/page-reader.fake';
import { createFindPage } from '../find-page.use-case';

describe('createFindPage', () => {
  it('should find the page at the address, under the caller’s signal', async () => {
    // Arrange
    const reader = createPageReaderFake({
      navigation: createNavigationFixture(),
      pages: createPagesFixture(),
    });
    const { signal } = new AbortController();

    // Act
    const found = await createFindPage(reader)(parseAddress('guides/write-a-book'), signal);

    // Assert
    expect({
      found,
      signals: reader.signals,
    }).toStrictEqual({
      found: createPageFixture(),
      signals: [
        signal,
      ],
    });
  });
});
