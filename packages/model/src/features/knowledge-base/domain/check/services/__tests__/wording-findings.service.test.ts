import { describe, expect, it } from 'bun:test';

import type { ReadBook } from '../../../book/value-objects';
import { buildConcept, buildMap } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildVocabulary,
  readStdWith,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import { BookValues, RecordKind, ReferenceVia } from '../../../contents/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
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
        {
          from: {
            id: 'module',
            kind: RecordKind.Concept,
          },
          to: {
            id: 'code',
            kind: RecordKind.Concept,
          },
          via: ReferenceVia.Definition,
        },
        {
          from: {
            id: 'keep-short',
            kind: RecordKind.Rule,
          },
          to: {
            id: 'function',
            kind: RecordKind.Concept,
          },
          via: ReferenceVia.Uses,
        },
        {
          from: {
            id: 'keep-named',
            kind: RecordKind.Rule,
          },
          to: {
            id: 'module',
            kind: RecordKind.Concept,
          },
          via: ReferenceVia.Uses,
        },
        {
          from: {
            id: 'keep-retrying',
            kind: RecordKind.Rule,
          },
          to: {
            id: 'code',
            kind: RecordKind.Concept,
          },
          via: ReferenceVia.Uses,
        },
      ],
    });
  });

  it('should find a definition whose bold word names no concept', () => {
    // Act
    const wording = listWording(
      readStdWith({
        'core/_code/vocabulary.yaml': buildVocabulary({
          concepts: [
            buildConcept({
              id: 'function',
              kindOf: 'code',
              definition: 'A **function** is code that a **phantom** calls.',
            }),
          ],
        }),
      }),
    );

    // Assert
    expect(wording.findings).toStrictEqual([
      {
        code: FindingCode.DefinitionNamesNothing,
        detail: [
          'phantom',
        ],
        family: LawFamily.Terms,
        subject: 'function',
      },
    ]);
  });

  it('should find nothing in a rule about no concept', () => {
    // Act
    const wording = listWording(
      readStdWith({
        'core/_code/rules/keep-vague.md': {
          rule: {
            body: 'Every **function** is kept.\n\n## Why\n\nIt reads better.\n\n## Examples\n\n```text title="Prefer"\na fixture\n```\n',
            front: buildMap({
              about: buildMap({
                role: 'code',
              }),
              'fact-type': 'code-does-thing',
              level: 'should',
              tightens: undefined,
              with: [],
            }),
          },
        },
      }),
    );

    // Assert
    expect([
      wording.findings,
      wording.notes,
    ]).toStrictEqual([
      [],
      [],
    ]);
  });

  it('should find a rule of core whose why names a chapter more specific than its own', () => {
    // Act
    const wording = listWording(
      readStdWith({
        'core/_code/rules/keep-kept.md': {
          rule: {
            body: 'Every **function** is kept.\n\n## Why\n\nPython reads it better.\n\n## Examples\n\n```text title="Prefer"\na fixture\n```\n',
            front: buildMap({
              about: buildMap({
                concept: 'function',
                role: 'code',
              }),
              'fact-type': 'code-does-thing',
              level: 'should',
              tightens: undefined,
              with: [],
            }),
          },
        },
      }),
    );

    // Assert
    expect(wording.findings).toStrictEqual([
      {
        code: FindingCode.NamesSpecificChapter,
        detail: [
          'python',
          'why',
        ],
        family: LawFamily.Scope,
        subject: 'keep-kept',
      },
    ]);
  });

  it('should find a concept read with core, which its definition naming core never needs', () => {
    // Act
    const wording = listWording(
      readStdWith({
        'core/_code/vocabulary.yaml': buildVocabulary({
          concepts: [
            buildConcept({
              id: 'function',
              kindOf: 'code',
            }),
            buildConcept({
              id: 'widget',
              definition: 'A **widget** is a thing of the Core.',
              with: [
                'core',
              ],
            }),
          ],
        }),
      }),
    );

    // Assert
    expect(wording.findings).toStrictEqual([
      {
        code: FindingCode.WithNotNeeded,
        detail: [
          'core',
        ],
        family: LawFamily.With,
        subject: 'widget',
      },
    ]);
  });
});
