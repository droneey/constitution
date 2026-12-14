import { describe, expect, it } from 'bun:test';

import { AbsolutePath } from '../../../../domain/source/value-objects';
import { createRepositoryReaderFake } from '../../../contracts/__tests__/repository-reader.fake';
import { createFindGuideIcon } from '../find-guide-icon.use-case';

const guideFile = AbsolutePath.create('/repository/docs/guides/upgrade.md');

describe('createFindGuideIcon', () => {
  it('should find the icon the repository gives the guide', () => {
    // Arrange
    const query = createFindGuideIcon({
      repositoryReader: createRepositoryReaderFake({
        guideIcons: {
          [guideFile]: 'CircleArrowUp',
        },
      }),
    });

    // Act
    const answer = query(guideFile);

    // Assert
    expect(answer).toStrictEqual('CircleArrowUp');
  });
});
