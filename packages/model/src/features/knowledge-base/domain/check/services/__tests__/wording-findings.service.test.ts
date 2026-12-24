import { describe, expect, it } from 'bun:test';

import type { ReadBook } from '../../../book/value-objects';
import type { BookFilesOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import { buildRuleFile } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildVocabulary,
  readStdWith,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import { BookValues, ReferenceVia } from '../../../contents/value-objects';
import { buildReference } from '../../../contents/value-objects/__tests__/contents.fixtures';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { BookWords } from '../../../vocabulary/value-objects';
import { listWordingFindings } from '../wording-findings.service';

type BookWording = ReturnType<typeof listWordingFindings>;

const listWording = (read: ReadBook): BookWording =>
  listWordingFindings(read, BookWords.create(read, BookValues.create(read)));

describe('listWordingFindings', () => {
  it('should find nothing in a book whose words keep every law, and refer each bold word to its concept', () => {
    // Act
    const wording = listWording(readStdWith());

    // Assert
    expect(wording).toStrictEqual({
      findings: [],
      notes: [],
      references: [
        buildReference('concept module', ReferenceVia.Definition, 'concept code'),
        buildReference('rule keep-short', ReferenceVia.Uses, 'concept function'),
        buildReference('rule keep-named', ReferenceVia.Uses, 'concept module'),
        buildReference('rule keep-retrying', ReferenceVia.Uses, 'concept code'),
      ],
    });
  });

  it.each<{
    readonly condition: string;
    readonly files: BookFilesOf;
    readonly found: readonly Finding[];
  }>([
    {
      condition: 'a definition whose bold word names no concept',
      files: {
        'core/_code/vocabulary.yaml': buildVocabulary(
          'concepts: [{ id: function, kind-of: code, definition: A **function** is code that a **phantom** calls. }]',
        ),
      },
      found: [
        prepareFinding(LawFamily.Terms, FindingCode.DefinitionNamesNothing)('function', 'phantom'),
      ],
    },
    {
      condition: 'a rule about no concept',
      files: {
        'core/_code/rules/keep-vague.md': buildRuleFile({
          front:
            '{ about: { role: code }, fact-type: code-does-thing, level: should, tightens: ~, with: [] }',
          statement: 'Every **function** is kept.',
        }),
      },
      found: [],
    },
    {
      condition: 'a rule of core whose why names a chapter more specific than its own',
      files: {
        'core/_code/rules/keep-kept.md': buildRuleFile({
          front:
            '{ about: { concept: function, role: code }, fact-type: code-does-thing, level: should, tightens: ~, with: [] }',
          statement: 'Every **function** is kept.',
          why: 'Python reads it better.',
        }),
      },
      found: [
        prepareFinding(LawFamily.Scope, FindingCode.NamesSpecificChapter)(
          'keep-kept',
          'python',
          'why',
        ),
      ],
    },
    {
      condition: 'a concept read with core, which its definition naming core never needs',
      files: {
        'core/_code/vocabulary.yaml': buildVocabulary(`
          concepts:
            - { id: function, kind-of: code }
            - { id: widget, definition: A **widget** is a thing of the Core., with: [core] }
        `),
      },
      found: [
        prepareFinding(LawFamily.With, FindingCode.WithNotNeeded)('widget', 'core'),
      ],
    },
  ])('should find what breaks a law when a book holds $condition', ({ files, found }) => {
    // Act
    const { findings, notes } = listWording(readStdWith(files));

    // Assert
    expect({
      findings,
      notes,
    }).toStrictEqual({
      findings: found,
      notes: [],
    });
  });
});
