import { describe, expect, it } from 'bun:test';

import type { ReadBook } from '../../../book/value-objects';
import {
  buildJoinedBook,
  buildReadBook,
  buildYamlFile,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildChapter,
  buildRule,
  buildVocabulary,
  noMarkers,
  readStdWith,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import { BookValues } from '../../../contents/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import type { CheckFindings } from '../../value-objects';
import { checkBook } from '../book-check.service';

const checkJoined = (own: ReadBook, ...library: readonly ReadBook[]): CheckFindings => {
  const joined = buildJoinedBook(own, library);

  return checkBook(joined, {
    trees: new Map(),
    values: BookValues.create(joined.read),
  });
};

describe('checkBook', () => {
  it('should find nothing in a book that keeps every law', () => {
    // Act
    const checked = checkJoined(readStdWith());

    // Assert
    expect(checked).toStrictEqual({
      findings: [],
      notes: [],
    });
  });

  it("should give the book's own findings and notes", () => {
    // Arrange
    const phantomStd = readStdWith({
      'core/_code/rules/keep-brief.md': buildRule({
        concept: 'function',
        level: 'must',
        statement: `Every **function** holds at most \`\${parameter.max-lines}\` lines.`,
      }),
      'core/_code/vocabulary.yaml': buildVocabulary(
        'concepts: [{ id: function, kind-of: code, definition: A **function** is code that a **phantom** calls. }]',
      ),
    });

    // Act
    const checked = checkJoined(phantomStd);

    // Assert
    expect(checked).toStrictEqual({
      findings: [
        prepareFinding(LawFamily.Terms, FindingCode.DefinitionNamesNothing)('function', 'phantom'),
      ],
      notes: [
        prepareFinding(LawFamily.Notes, FindingCode.NearDuplicateUnlinked)(
          'keep-brief',
          'keep-short',
        ),
      ],
    });
  });

  it("should leave out the findings and notes on a required book's records, and keep the joining's", () => {
    // Arrange
    const own = buildReadBook('corp', {
      'book.yaml': buildYamlFile('{ id: corp, requires: [std, ghost] }'),
      'core/chapter.yaml': buildChapter(),
      'core/markers.yaml': noMarkers,
      'core/vocabulary.yaml': buildVocabulary(),
    });
    const required = readStdWith({
      'core/_code/vocabulary.yaml': buildVocabulary(`
        concepts:
          - id: function
            kind-of: code
            definition: A **function** is code that a **phantom** calls.
            with: [go]
      `),
      'languages/@go/chapter.yaml': buildChapter(),
    });

    // Act
    const checked = checkJoined(own, required);

    // Assert
    expect(checked).toStrictEqual({
      findings: [
        prepareFinding(LawFamily.Dependencies, FindingCode.NamesNothing)(
          'corp',
          'book',
          'requires',
          'ghost',
        ),
      ],
      notes: [],
    });
  });
});
