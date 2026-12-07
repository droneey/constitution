import { describe, expect, it } from 'bun:test';

import {
  createNavigationFixture,
  createPagesFixture,
} from '../../../../../__tests__/content.fixtures';
import { createPageReaderFake } from '../../../../contracts/__tests__/page-reader.fake';
import { createReadNavigation } from '../read-navigation.use-case';

describe('createReadNavigation', () => {
  it('should read the navigation, under the caller’s signal', async () => {
    // Arrange
    const reader = createPageReaderFake({
      navigation: createNavigationFixture(),
      pages: createPagesFixture(),
    });
    const { signal } = new AbortController();

    // Act
    const found = await createReadNavigation(reader)(signal);

    // Assert
    expect({
      found,
      signals: reader.signals,
    }).toStrictEqual({
      found: createNavigationFixture(),
      signals: [
        signal,
      ],
    });
  });
});
