import { describe, expect, it } from 'bun:test';

import { createRepositoryReaderFake } from '../../../contracts/__tests__/repository-reader.fake';
import { createReadRelease } from '../read-release.use-case';

describe('createReadRelease', () => {
  it("should read the release the standard book's package names", () => {
    // Arrange
    const query = createReadRelease({
      repositoryReader: createRepositoryReaderFake({
        release: '1.2.3',
      }),
    });

    // Act
    const answer = query();

    // Assert
    expect(answer).toStrictEqual('1.2.3');
  });
});
