import { describe, expect, it } from 'bun:test';

import { AbsolutePath } from '../../../../domain/source/value-objects';
import { createRepositoryReaderFake } from '../../../contracts/__tests__/repository-reader.fake';
import { createReadPageMarkdown } from '../read-page-markdown.use-case';

const guideFile = AbsolutePath.create('/repository/docs/guides/upgrade.md');

describe('createReadPageMarkdown', () => {
  it('should read the Markdown the repository holds in the file', () => {
    // Arrange
    const markdown = '# Upgrade\n';
    const query = createReadPageMarkdown({
      repositoryReader: createRepositoryReaderFake({
        markdowns: {
          [guideFile]: markdown,
        },
      }),
    });

    // Act
    const answer = query(guideFile);

    // Assert
    expect(answer).toStrictEqual(markdown);
  });
});
