import { describe, expect, it } from 'bun:test';

import type { SiteLayout } from '../../../domain/layout/types';
import type { AbsolutePath } from '../../../domain/source/value-objects';
import type { RepositoryReaderPort } from '../repository-reader.port';

interface Answer<TAsked> {
  readonly answer: string;
  readonly asked: TAsked;
}

interface RepositoryReaderCase {
  readonly description: Answer<string>;
  readonly documentIcon: Answer<AbsolutePath>;
  readonly guideIcon: Answer<AbsolutePath>;
  readonly layout: SiteLayout;
  readonly leave: () => void;
  readonly link: {
    readonly address: string;
    readonly from: AbsolutePath;
    readonly url: string;
  };
  readonly markdown: {
    readonly file: AbsolutePath;
    readonly text: string;
  };
  readonly missingFile: AbsolutePath;
  readonly release: string;
  readonly repositoryReader: RepositoryReaderPort;
  readonly summary: Answer<string>;
  readonly tagline: string;
}

export const describeRepositoryReader = (
  name: string,
  createCase: () => RepositoryReaderCase,
): void => {
  describe(`${name} as a repository reader`, () => {
    it('should read what the repository holds', () => {
      // Arrange
      const { leave, repositoryReader, ...repository } = createCase();

      // Act
      const read = {
        description: repositoryReader.readEntryDescription(repository.description.asked),
        documentIcon: repositoryReader.findDocumentIcon(repository.documentIcon.asked),
        guideIcon: repositoryReader.findGuideIcon(repository.guideIcon.asked),
        layout: repositoryReader.readLayout(),
        link: repositoryReader.resolveLink(repository.link.from, repository.link.url),
        markdown: repositoryReader.readMarkdown(repository.markdown.file),
        release: repositoryReader.readRelease(),
        summary: repositoryReader.readSectionSummary(repository.summary.asked),
        tagline: repositoryReader.readTagline(),
      };
      leave();

      // Assert
      expect(read).toStrictEqual({
        description: repository.description.answer,
        documentIcon: repository.documentIcon.answer,
        guideIcon: repository.guideIcon.answer,
        layout: repository.layout,
        link: repository.link.address,
        markdown: repository.markdown.text,
        release: repository.release,
        summary: repository.summary.answer,
        tagline: repository.tagline,
      });
    });

    it('should resolve no address for a link outside the repository', () => {
      // Arrange
      const { leave, link, repositoryReader } = createCase();

      // Act
      const address = repositoryReader.resolveLink(link.from, 'https://example.com');
      leave();

      // Assert
      expect(address).toBeUndefined();
    });

    it('should read no Markdown from a file the repository does not hold', () => {
      // Arrange
      const { leave, missingFile, repositoryReader } = createCase();

      // Act
      const markdown = repositoryReader.readMarkdown(missingFile);
      leave();

      // Assert
      expect(markdown).toBeUndefined();
    });
  });
};
