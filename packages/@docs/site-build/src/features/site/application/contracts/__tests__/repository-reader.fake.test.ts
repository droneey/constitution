import { describe, expect, it } from 'bun:test';

import { AbsolutePath } from '../../../domain/source/value-objects';
import { createRepositoryReaderFake, emptyLayoutFixture } from './repository-reader.fake';
import { describeRepositoryReader } from './repository-reader.suite';

const guideFile = AbsolutePath.create('/repository/docs/guides/upgrade.md');

const documentFile = AbsolutePath.create('/repository/DECISIONS.md');

const layout = {
  ...emptyLayoutFixture,
  documents: {
    'DECISIONS.md': 'decisions',
  },
};

describeRepositoryReader('the repository reader fake', () => ({
  description: {
    answer: 'The words the rules use.',
    asked: 'glossary',
  },
  documentIcon: {
    answer: 'Scale',
    asked: documentFile,
  },
  guideIcon: {
    answer: 'CircleArrowUp',
    asked: guideFile,
  },
  layout,
  leave: (): void => undefined,
  link: {
    address: '/docs/decisions',
    from: guideFile,
    url: '../../DECISIONS.md',
  },
  markdown: {
    file: guideFile,
    text: '# Upgrade\n',
  },
  missingFile: AbsolutePath.create('/repository/docs/missing.md'),
  release: '1.2.3',
  repositoryReader: createRepositoryReaderFake({
    descriptions: {
      glossary: 'The words the rules use.',
    },
    documentIcons: {
      [documentFile]: 'Scale',
    },
    guideIcons: {
      [guideFile]: 'CircleArrowUp',
    },
    layout,
    links: {
      '../../DECISIONS.md': '/docs/decisions',
    },
    markdowns: {
      [guideFile]: '# Upgrade\n',
    },
    release: '1.2.3',
    summaries: {
      'Quick start': 'Install, pin, ratify.',
    },
    tagline: 'The rules every repository is built by',
  }),
  summary: {
    answer: 'Install, pin, ratify.',
    asked: 'Quick start',
  },
  tagline: 'The rules every repository is built by',
}));

describe('createRepositoryReaderFake', () => {
  it('should read an empty repository when given none', () => {
    // Arrange
    const repositoryReader = createRepositoryReaderFake();

    // Act
    const read = {
      description: repositoryReader.readEntryDescription('glossary'),
      documentIcon: repositoryReader.findDocumentIcon(documentFile),
      guideIcon: repositoryReader.findGuideIcon(guideFile),
      layout: repositoryReader.readLayout(),
      link: repositoryReader.resolveLink(guideFile, '../../DECISIONS.md'),
      markdown: repositoryReader.readMarkdown(guideFile),
      release: repositoryReader.readRelease(),
      summary: repositoryReader.readSectionSummary('Quick start'),
      tagline: repositoryReader.readTagline(),
    };

    // Assert
    expect(read).toStrictEqual({
      description: undefined,
      documentIcon: undefined,
      guideIcon: undefined,
      layout: emptyLayoutFixture,
      link: undefined,
      markdown: undefined,
      release: '0.0.0',
      summary: undefined,
      tagline: '',
    });
  });
});
