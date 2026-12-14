import { describe, expect, it } from 'bun:test';

import { createRepositoryReaderFake } from '../../../contracts/__tests__/repository-reader.fake';
import { createReadSectionSummary } from '../read-section-summary.use-case';

describe('createReadSectionSummary', () => {
  it('should read the summary the README gives the section', () => {
    // Arrange
    const summary = 'Install, pin, ratify.';
    const query = createReadSectionSummary({
      repositoryReader: createRepositoryReaderFake({
        summaries: {
          'Quick start': summary,
        },
      }),
    });

    // Act
    const answer = query('Quick start');

    // Assert
    expect(answer).toStrictEqual(summary);
  });
});
