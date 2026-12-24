import { describe, expect, it } from 'bun:test';

import { emptyLayoutFixture } from '../../../../__tests__/site.fixtures';
import { createRepositoryReaderFake } from '../../../contracts/__tests__/repository-reader.fake';
import { createReadSiteLayout } from '../read-site-layout.use-case';

describe('createReadSiteLayout', () => {
  it("should read the sidebar's layout the README gives", () => {
    // Arrange
    const layout = {
      ...emptyLayoutFixture,
      glossary: 'terms',
    };
    const query = createReadSiteLayout({
      repositoryReader: createRepositoryReaderFake({
        layout,
      }),
    });

    // Act
    const answer = query();

    // Assert
    expect(answer).toStrictEqual(layout);
  });
});
