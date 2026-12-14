import { describe, expect, it } from 'bun:test';

import { createRepositoryReaderFake } from '../../../contracts/__tests__/repository-reader.fake';
import { createReadTagline } from '../read-tagline.use-case';

describe('createReadTagline', () => {
  it('should read the tagline the brand holds', () => {
    // Arrange
    const tagline = 'The rules every repository is built by';
    const query = createReadTagline({
      repositoryReader: createRepositoryReaderFake({
        tagline,
      }),
    });

    // Act
    const answer = query();

    // Assert
    expect(answer).toStrictEqual(tagline);
  });
});
