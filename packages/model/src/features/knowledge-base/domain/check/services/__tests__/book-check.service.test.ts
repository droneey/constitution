import { describe, expect, it } from 'bun:test';

import type { ReadBook } from '../../../book/value-objects';
import {
  conceptOf,
  mapOf,
  readBookOf,
  readJoinedBookOf,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  chapterOf,
  markersOf,
  readStdWith,
  ruleOf,
  vocabularyOf,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import { BookValues } from '../../../contents/value-objects';
import { writeVariable } from '../../../document/value-objects';
import { FindingCode } from '../../../finding/value-objects';
import type { CheckFindings } from '../../value-objects';
import { checkBook } from '../book-check.service';

const checkJoined = (own: ReadBook, library: readonly ReadBook[]): CheckFindings => {
  const joined = readJoinedBookOf(own, library);

  return checkBook(joined, {
    trees: new Map(),
    values: BookValues.create(joined.read),
  });
};

const phantomStd = readStdWith({
  'core/_code/rules/keep-brief.md': ruleOf({
    concept: 'function',
    level: 'must',
    statement: `Every **function** holds at most ${writeVariable('parameter.max-lines')} lines.`,
  }),
  'core/_code/vocabulary.yaml': vocabularyOf({
    concepts: [
      conceptOf({
        id: 'function',
        kindOf: 'code',
        definition: 'A **function** is code that a **phantom** calls.',
      }),
    ],
  }),
});

describe('checkBook', () => {
  it('should find nothing in a book that keeps every law', () => {
    // Act
    const checked = checkJoined(readStdWith(), []);

    // Assert
    expect(checked).toStrictEqual({
      findings: [],
      notes: [],
    });
  });

  it("should give the book's own findings and notes", () => {
    // Act
    const checked = checkJoined(phantomStd, []);

    // Assert
    expect([
      checked.findings.map((finding) => [
        finding.code,
        finding.subject,
      ]),
      checked.notes.map((note) => [
        note.code,
        note.subject,
      ]),
    ]).toStrictEqual([
      [
        [
          FindingCode.DefinitionNamesNothing,
          'function',
        ],
      ],
      [
        [
          FindingCode.NearDuplicateUnlinked,
          'keep-brief',
        ],
      ],
    ]);
  });

  it("should leave out the findings and notes on a required book's records, and keep the joining's", () => {
    // Arrange
    const own = readBookOf('corp', {
      'book.yaml': {
        yaml: mapOf({
          id: 'corp',
          requires: [
            'std',
            'ghost',
          ],
        }),
      },
      'core/chapter.yaml': chapterOf({}),
      'core/markers.yaml': markersOf(),
      'core/vocabulary.yaml': vocabularyOf({}),
    });

    const required = readStdWith({
      'core/_code/vocabulary.yaml': vocabularyOf({
        concepts: [
          conceptOf({
            id: 'function',
            kindOf: 'code',
            definition: 'A **function** is code that a **phantom** calls.',
            with: [
              'go',
            ],
          }),
        ],
      }),
      'languages/@go/chapter.yaml': chapterOf({}),
    });

    // Act
    const checked = checkJoined(own, [
      required,
    ]);

    // Assert
    expect([
      checked.findings.map((finding) => [
        finding.code,
        finding.subject,
      ]),
      checked.notes,
    ]).toStrictEqual([
      [
        [
          FindingCode.NamesNothing,
          'corp',
        ],
      ],
      [],
    ]);
  });
});
