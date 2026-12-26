import { describe, expect, it } from 'bun:test';

import { stdFiles } from '../../../../../domain/book/value-objects/__tests__/std-book.fixtures';
import { YamlRefusal } from '../../../../../domain/document/value-objects';
import { writeMeanings } from '../../../../../domain/finding/value-objects/__tests__/finding.fixtures';
import { buildBook, createFakeBooks, fakeLibrary } from '../../../__tests__/books.fixtures';
import { createReadBook } from '../read-book.use-case';

const bareRuled = createFakeBooks({
  std: {
    ...stdFiles,
    'core/_code/rules/keep-bare.md': {
      text: 'Every **code** is bare.',
    },
  },
});

describe('createReadBook', () => {
  it('should read each rule file by its front matter through the port', () => {
    // Act
    const { rules } = createReadBook(fakeLibrary.ports)(buildBook('std'));

    // Assert
    expect(rules.map((rule) => `${rule.id} ${rule.level}`)).toStrictEqual([
      'keep-short must',
      'keep-named should',
      'keep-retrying must',
    ]);
  });

  it.each([
    {
      condition: 'a rule file has no front matter',
      fake: bareRuled,
      found: [
        'no-front-matter | keep-bare',
      ],
      name: 'std',
    },
    {
      condition: 'it cannot decode a file',
      fake: fakeLibrary,
      found: [
        'book-record-missing | broken',
        'chapter-record-missing | core | core',
        'record-file-missing | core | markers.yaml',
        `unreadable | core/vocabulary.yaml | ${YamlRefusal.Unparsable}`,
      ],
      name: 'broken',
    },
  ])('should find what it cannot read when $condition', ({ fake, found, name }) => {
    // Act
    const { findings } = createReadBook(fake.ports)(buildBook(name, fake));

    // Assert
    expect(writeMeanings(findings)).toStrictEqual(found);
  });
});
