import { describe, expect, it } from 'bun:test';

import { createRepositoryReaderFake } from '../../../contracts/__tests__/repository-reader.fake';
import { createReadEntryDescription } from '../read-entry-description.use-case';

describe('createReadEntryDescription', () => {
  it("should read the description the README gives the page's entry", () => {
    // Arrange
    const description = 'The words the rules use.';
    const query = createReadEntryDescription({
      repositoryReader: createRepositoryReaderFake({
        descriptions: {
          glossary: description,
        },
      }),
    });

    // Act
    const answer = query('glossary');

    // Assert
    expect(answer).toStrictEqual(description);
  });
});
