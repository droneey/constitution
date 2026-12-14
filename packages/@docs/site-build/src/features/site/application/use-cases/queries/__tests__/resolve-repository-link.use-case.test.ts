import { describe, expect, it } from 'bun:test';

import { AbsolutePath } from '../../../../domain/source/value-objects';
import { createRepositoryReaderFake } from '../../../contracts/__tests__/repository-reader.fake';
import { createResolveRepositoryLink } from '../resolve-repository-link.use-case';

const guideFile = AbsolutePath.create('/repository/docs/guides/upgrade.md');

describe('createResolveRepositoryLink', () => {
  it('should resolve the link to the address the repository gives it', () => {
    // Arrange
    const query = createResolveRepositoryLink({
      repositoryReader: createRepositoryReaderFake({
        links: {
          '../../DECISIONS.md': '/docs/decisions',
        },
      }),
    });

    // Act
    const answer = query(guideFile, '../../DECISIONS.md');

    // Assert
    expect(answer).toStrictEqual('/docs/decisions');
  });
});
