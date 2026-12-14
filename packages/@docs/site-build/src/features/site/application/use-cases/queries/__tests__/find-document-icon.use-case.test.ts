import { describe, expect, it } from 'bun:test';

import { AbsolutePath } from '../../../../domain/source/value-objects';
import { createRepositoryReaderFake } from '../../../contracts/__tests__/repository-reader.fake';
import { createFindDocumentIcon } from '../find-document-icon.use-case';

const documentFile = AbsolutePath.create('/repository/DECISIONS.md');

describe('createFindDocumentIcon', () => {
  it('should find the icon the repository gives the document', () => {
    // Arrange
    const query = createFindDocumentIcon({
      repositoryReader: createRepositoryReaderFake({
        documentIcons: {
          [documentFile]: 'Scale',
        },
      }),
    });

    // Act
    const answer = query(documentFile);

    // Assert
    expect(answer).toStrictEqual('Scale');
  });
});
