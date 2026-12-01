import { describe, expect, it } from 'bun:test';

import { stdFiles } from '../../../../../domain/book/value-objects/__tests__/std-book.fixtures';
import { YamlRefusal } from '../../../../../domain/document/value-objects';
import { FindingCode } from '../../../../../domain/finding/value-objects';
import { readMeanings } from '../../../../../domain/finding/value-objects/__tests__/finding.fixtures';
import { Level } from '../../../../../domain/rule/value-objects';
import {
  buildBook,
  createFakeBooks,
  fakeLibrary,
  requireBook,
} from '../../../__tests__/books.fixtures';
import { createReadBook } from '../read-book.use-case';

const bareRuled = createFakeBooks(
  {
    std: {
      ...stdFiles,
      'core/_code/rules/keep-bare.md': {
        text: 'Every **code** is bare.',
      },
    },
  },
  {},
);

describe('createReadBook', () => {
  it('should read each rule file by its front matter through the port', () => {
    // Arrange
    const readBook = createReadBook(fakeLibrary.ports);

    // Act
    const read = readBook(buildBook('std'));

    // Assert
    expect(
      read.rules.map((rule) => [
        rule.id,
        rule.level,
      ]),
    ).toStrictEqual([
      [
        'keep-short',
        Level.Must,
      ],
      [
        'keep-named',
        Level.Should,
      ],
      [
        'keep-retrying',
        Level.Must,
      ],
    ]);
  });

  it('should find a rule file with no front matter', () => {
    // Arrange
    const readBook = createReadBook(bareRuled.ports);

    // Act
    const read = readBook(requireBook(bareRuled, 'std'));

    // Assert
    expect(readMeanings(read.findings)).toStrictEqual([
      [
        FindingCode.NoFrontMatter,
        'keep-bare',
      ],
    ]);
  });

  it('should find a file it cannot decode unreadable', () => {
    // Arrange
    const readBook = createReadBook(fakeLibrary.ports);

    // Act
    const read = readBook(buildBook('broken'));

    // Assert
    expect(readMeanings(read.findings)).toStrictEqual([
      [
        FindingCode.BookRecordMissing,
        'broken',
      ],
      [
        FindingCode.ChapterRecordMissing,
        'core',
        'core',
      ],
      [
        FindingCode.RecordFileMissing,
        'core',
        'markers.yaml',
      ],
      [
        FindingCode.Unreadable,
        'core/vocabulary.yaml',
        YamlRefusal.Unparsable,
      ],
    ]);
  });
});
