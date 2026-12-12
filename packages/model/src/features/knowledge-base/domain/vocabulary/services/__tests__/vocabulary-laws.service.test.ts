import { describe, expect, it } from 'bun:test';

import type { FactTypeRecord } from '../../../fact-type/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { createFinding, FindingCode, LawFamily } from '../../../finding/value-objects';
import type { RuleRecord } from '../../../rule/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import type { BookWords } from '../../value-objects';
import {
  buildBookWords,
  buildConceptRecord,
  buildRule,
} from '../../value-objects/__tests__/vocabulary.fixtures';
import {
  listAboutFindings,
  listDefinitionFindings,
  listNearDuplicateNotes,
  listTermFindings,
  listWordFindings,
} from '../vocabulary-laws.service';

const kinds = buildBookWords([
  buildConceptRecord({
    id: 'artefact',
    preferred: 'artefact',
  }),
  buildConceptRecord({
    id: 'code',
    kindOf: 'artefact',
    preferred: 'code',
  }),
  buildConceptRecord({
    admitted: [
      'Code',
    ],
    id: 'function',
    kindOf: 'code',
    preferred: 'function',
  }),
  buildConceptRecord({
    id: 'test',
    preferred: 'test',
  }),
]);

const apart = buildBookWords([
  buildConceptRecord({
    chapter: 'python',
    id: 'snake',
    preferred: 'serpent',
  }),
  buildConceptRecord({
    chapter: 'javascript',
    id: 'viper',
    preferred: 'serpent',
  }),
]);

describe('listWordFindings', () => {
  it.each<{
    readonly condition: string;
    readonly findings: readonly Finding[];
    readonly rules: readonly RuleRecord[];
    readonly words: BookWords;
  }>([
    {
      condition: 'when a concept admits the word its kin prefers',
      findings: [
        createFinding(LawFamily.KinWords, FindingCode.AdmittedIsKinWord, {
          detail: [
            'code',
            'code',
          ],
          subject: 'function',
        }),
      ],
      rules: [],
      words: kinds,
    },
    {
      condition: 'when two concepts that meet in one place share a word',
      findings: [
        createFinding(LawFamily.Words, FindingCode.WordNamesTwoConcepts, {
          detail: [
            'record-a',
            'record-b',
          ],
          subject: 'record',
        }),
      ],
      rules: [],
      words: buildBookWords([
        buildConceptRecord({
          id: 'record-b',
          preferred: 'record',
        }),
        buildConceptRecord({
          id: 'record-a',
          preferred: 'Record',
        }),
      ]),
    },
    {
      condition: 'when a concept that prefers no word admits the word another prefers',
      findings: [
        createFinding(LawFamily.Words, FindingCode.WordNamesTwoConcepts, {
          detail: [
            'record-a',
            'record-b',
          ],
          subject: 'record',
        }),
      ],
      rules: [],
      words: buildBookWords([
        buildConceptRecord({
          admitted: [
            'record',
          ],
          id: 'record-a',
        }),
        buildConceptRecord({
          id: 'record-b',
          preferred: 'record',
        }),
      ]),
    },
    {
      condition: 'when kin concepts prefer one word',
      findings: [
        createFinding(LawFamily.Words, FindingCode.WordNamesTwoConcepts, {
          detail: [
            'code',
            'function',
          ],
          subject: 'code',
        }),
      ],
      rules: [],
      words: buildBookWords([
        buildConceptRecord({
          id: 'code',
          preferred: 'code',
        }),
        buildConceptRecord({
          admitted: [
            'routine',
          ],
          id: 'function',
          kindOf: 'code',
          preferred: 'code',
        }),
      ]),
    },
    {
      condition: 'when one of two concepts sees the other, which does not see it',
      findings: [
        createFinding(LawFamily.Words, FindingCode.WordNamesTwoConcepts, {
          detail: [
            'js-record',
            'ts-record',
          ],
          subject: 'record',
        }),
      ],
      rules: [],
      words: buildBookWords([
        buildConceptRecord({
          chapter: 'typescript',
          id: 'ts-record',
          preferred: 'record',
        }),
        buildConceptRecord({
          chapter: 'javascript',
          id: 'js-record',
          preferred: 'record',
        }),
      ]),
    },
    {
      condition: 'when two concepts that meet in one place prefer no word',
      findings: [],
      rules: [],
      words: buildBookWords([
        buildConceptRecord({
          id: 'record-a',
        }),
        buildConceptRecord({
          id: 'record-b',
        }),
      ]),
    },
    {
      condition: 'when two concepts that meet in no place share a word',
      findings: [],
      rules: [],
      words: apart,
    },
    {
      condition: 'when two concepts that one rule sees share a word',
      findings: [
        createFinding(LawFamily.Words, FindingCode.WordNamesTwoConcepts, {
          detail: [
            'snake',
            'viper',
          ],
          subject: 'serpent',
        }),
      ],
      rules: [
        buildRule({
          chapter: 'javascript',
          id: 'name-serpents',
          slice: undefined,
          statement: 'Name each serpent.',
          with: [
            'python',
          ],
        }),
      ],
      words: apart,
    },
    {
      condition: 'when a rule sees only one of two concepts that meet in no place',
      findings: [],
      rules: [
        buildRule({
          chapter: 'python',
          id: 'name-snakes',
          slice: undefined,
          statement: 'Name each serpent.',
        }),
      ],
      words: apart,
    },
    {
      condition: "when a required book's concept and one of the book's own share a word",
      findings: [
        createFinding(LawFamily.Words, FindingCode.WordNamesTwoConcepts, {
          detail: [
            'acme/record-a',
            'record-b',
          ],
          subject: 'record',
        }),
      ],
      rules: [],
      words: buildBookWords([
        buildConceptRecord({
          id: 'acme/record-a',
          preferred: 'record',
        }),
        buildConceptRecord({
          id: 'record-b',
          preferred: 'record',
        }),
      ]),
    },
    {
      condition: "when two required books' concepts share a word",
      findings: [],
      rules: [],
      words: buildBookWords([
        buildConceptRecord({
          id: 'base/record-a',
          preferred: 'record',
        }),
        buildConceptRecord({
          id: 'base/record-b',
          preferred: 'record',
        }),
      ]),
    },
  ])('should find what holds $condition', ({ findings, rules, words }) => {
    // Act
    const found = listWordFindings(words, rules);

    // Assert
    expect(found).toStrictEqual(findings);
  });
});

describe('listTermFindings', () => {
  it("should find the rule's bold terms that name nothing and its admitted words, and note its unmarked and ambiguous terms", () => {
    // Arrange
    const rule = buildRule({
      id: 'keep-it',
      statement: 'Keep it.',
    });

    // Act
    const found = listTermFindings(rule, {
      admitted: [
        {
          concept: 'rule',
          word: 'norm',
        },
      ],
      ambiguous: [
        'record',
      ],
      exempts: new Set(),
      nothing: [
        'ghost',
      ],
      outside: [],
      terms: [],
      unmarked: [
        'rule file',
      ],
      uses: new Set(),
    });

    // Assert
    expect(found).toStrictEqual({
      findings: [
        createFinding(LawFamily.Terms, FindingCode.BoldNamesNothing, {
          detail: [
            'ghost',
          ],
          subject: 'keep-it',
        }),
        createFinding(LawFamily.Lints, FindingCode.AdmittedWord, {
          detail: [
            'norm',
            'rule',
          ],
          subject: 'keep-it',
        }),
      ],
      notes: [
        createFinding(LawFamily.Notes, FindingCode.TermUnmarked, {
          detail: [
            'rule file',
          ],
          subject: 'keep-it',
        }),
        createFinding(LawFamily.Notes, FindingCode.WordSenseToCheck, {
          detail: [
            'record',
          ],
          subject: 'keep-it',
        }),
      ],
    });
  });
});

const calls: FactTypeRecord = {
  id: 'calls',
  place: {
    chapter: ChapterId.create('core'),
    slice: undefined,
  },
  reading: '<caller> calls',
  roles: [
    {
      concept: 'function',
      id: 'caller',
    },
  ],
  with: [],
};

describe('listAboutFindings', () => {
  it.each<{
    readonly about: RuleRecord['about'];
    readonly condition: string;
    readonly factType: string | undefined;
    readonly findings: readonly Finding[];
    readonly uses: ReadonlySet<string>;
  }>([
    {
      about: {
        concept: 'code',
        role: 'callee',
      },
      condition:
        'when its role is none of its fact type, and its statement uses no kind of its concept',
      factType: 'calls',
      findings: [
        createFinding(LawFamily.About, FindingCode.AboutNotRole, {
          detail: [
            'calls',
            'callee',
          ],
          subject: 'keep-it',
        }),
        createFinding(LawFamily.About, FindingCode.AboutNotUsed, {
          detail: [
            'code',
          ],
          subject: 'keep-it',
        }),
      ],
      uses: new Set(),
    },
    {
      about: {
        concept: 'test',
        role: 'caller',
      },
      condition: 'when its concept is no kind of the concept its role plays',
      factType: 'calls',
      findings: [
        createFinding(LawFamily.About, FindingCode.AboutNotKind, {
          detail: [
            'test',
            'function',
          ],
          subject: 'keep-it',
        }),
      ],
      uses: new Set([
        'test',
      ]),
    },
    {
      about: {
        concept: 'function',
        role: 'caller',
      },
      condition: 'when its concept plays its role and its statement uses it',
      factType: 'calls',
      findings: [],
      uses: new Set([
        'function',
      ]),
    },
    {
      about: {
        concept: 'function',
        role: undefined,
      },
      condition: 'when it names a fact type and no role',
      factType: 'calls',
      findings: [],
      uses: new Set([
        'function',
      ]),
    },
    {
      about: {
        concept: 'code',
        role: undefined,
      },
      condition: 'when its statement uses a kind of its concept',
      factType: undefined,
      findings: [],
      uses: new Set([
        'function',
      ]),
    },
    {
      about: {
        concept: 'function',
        role: undefined,
      },
      condition: 'when its statement uses only a genus of its concept',
      factType: undefined,
      findings: [
        createFinding(LawFamily.About, FindingCode.AboutNotUsed, {
          detail: [
            'function',
          ],
          subject: 'keep-it',
        }),
      ],
      uses: new Set([
        'code',
      ]),
    },
    {
      about: {
        concept: 'ghost',
        role: 'caller',
      },
      condition: 'when its concept is none of the book',
      factType: 'calls',
      findings: [],
      uses: new Set(),
    },
  ])('should find what holds $condition', ({ about, factType, findings, uses }) => {
    // Act
    const found = listAboutFindings(kinds, {
      factTypes: new Map([
        [
          'calls',
          calls,
        ],
      ]),
      rule: buildRule({
        about,
        factType,
        id: 'keep-it',
        statement: 'Keep it.',
      }),
      uses,
    });

    // Assert
    expect(found).toStrictEqual(findings);
  });
});

const LONG_STATEMENT = 'Keep each **rule** short and clear in every file.';

// Why: seventeen words two statements share,
// so one more word in one and two more in the other weigh them at 17/20.
const NATO =
  'Alpha bravo charlie delta echo foxtrot golf hotel india juliet kilo lima mike november oscar papa quebec';

describe('listNearDuplicateNotes', () => {
  it.each<{
    readonly condition: string;
    readonly notes: ReturnType<typeof listNearDuplicateNotes>;
    readonly rules: Parameters<typeof listNearDuplicateNotes>[0];
  }>([
    {
      condition: 'when neither tightens the other',
      notes: [
        {
          code: FindingCode.NearDuplicateUnlinked,
          detail: [
            'keep-b',
          ],
          family: LawFamily.Notes,
          subject: 'keep-a',
        },
      ],
      rules: [
        buildRule({
          factType: 'keeps',
          id: 'keep-b',
          statement: LONG_STATEMENT,
        }),
        buildRule({
          factType: 'keeps',
          id: 'keep-a',
          statement: 'Keep each rule short and clear in every file!',
        }),
      ],
    },
    {
      condition: "when one's tightens run in a cycle that never reaches the other",
      notes: [
        {
          code: FindingCode.NearDuplicateUnlinked,
          detail: [
            'keep-b',
          ],
          family: LawFamily.Notes,
          subject: 'keep-a',
        },
      ],
      rules: [
        buildRule({
          factType: 'keeps',
          id: 'keep-b',
          statement: LONG_STATEMENT,
          tightens: 'keep-c',
        }),
        buildRule({
          factType: 'keeps',
          id: 'keep-c',
          statement: 'Name each module after the one thing it holds.',
          tightens: 'keep-b',
        }),
        buildRule({
          factType: 'keeps',
          id: 'keep-a',
          statement: 'Keep each rule short and clear in every file!',
        }),
      ],
    },
    {
      condition: 'when one tightens the other',
      notes: [],
      rules: [
        buildRule({
          factType: 'keeps',
          id: 'keep-b',
          statement: LONG_STATEMENT,
          tightens: 'keep-a',
        }),
        buildRule({
          factType: 'keeps',
          id: 'keep-a',
          statement: 'Keep each rule short and clear in every file!',
        }),
      ],
    },
    {
      condition: 'when the later one tightens the earlier',
      notes: [],
      rules: [
        buildRule({
          factType: 'keeps',
          id: 'keep-a',
          statement: 'Keep each rule short and clear in every file!',
        }),
        buildRule({
          factType: 'keeps',
          id: 'keep-b',
          statement: LONG_STATEMENT,
          tightens: 'keep-a',
        }),
      ],
    },
    {
      condition: 'when one tightens the other through a third',
      notes: [],
      rules: [
        buildRule({
          factType: 'keeps',
          id: 'keep-b',
          statement: LONG_STATEMENT,
          tightens: 'keep-c',
        }),
        buildRule({
          factType: 'keeps',
          id: 'keep-c',
          statement: 'Name each module after the one thing it holds.',
          tightens: 'keep-a',
        }),
        buildRule({
          factType: 'keeps',
          id: 'keep-a',
          statement: 'Keep each rule short and clear in every file!',
        }),
      ],
    },
    {
      condition: 'when one has no fact type',
      notes: [],
      rules: [
        buildRule({
          factType: undefined,
          id: 'keep-b',
          statement: LONG_STATEMENT,
        }),
        buildRule({
          factType: 'keeps',
          id: 'keep-a',
          statement: 'Keep each rule short and clear in every file!',
        }),
      ],
    },
    {
      condition: 'when neither has a fact type',
      notes: [],
      rules: [
        buildRule({
          factType: undefined,
          id: 'keep-b',
          statement: LONG_STATEMENT,
        }),
        buildRule({
          factType: undefined,
          id: 'keep-a',
          statement: 'Keep each rule short and clear in every file!',
        }),
      ],
    },
    {
      condition: 'when they differ in one word',
      notes: [],
      rules: [
        buildRule({
          factType: 'keeps',
          id: 'keep-b',
          statement: 'Keep each rule short and clear in every file.',
        }),
        buildRule({
          factType: 'keeps',
          id: 'keep-a',
          statement: 'Kept each rule short and clear in every file.',
        }),
      ],
    },
    {
      condition: 'when their fact types differ',
      notes: [],
      rules: [
        buildRule({
          factType: 'other',
          id: 'keep-b',
          statement: LONG_STATEMENT,
        }),
        buildRule({
          factType: 'keeps',
          id: 'keep-a',
          statement: 'Keep each rule short and clear in every file!',
        }),
      ],
    },
    {
      condition: 'when they share just enough of their words',
      notes: [
        {
          code: FindingCode.NearDuplicateUnlinked,
          detail: [
            'keep-b',
          ],
          family: LawFamily.Notes,
          subject: 'keep-a',
        },
      ],
      rules: [
        buildRule({
          factType: 'keeps',
          id: 'keep-b',
          statement: `${NATO} romeo.`,
        }),
        buildRule({
          factType: 'keeps',
          id: 'keep-a',
          statement: `${NATO} sierra tango.`,
        }),
      ],
    },
    {
      condition: 'when each statement weighs just enough words',
      notes: [
        {
          code: FindingCode.NearDuplicateUnlinked,
          detail: [
            'keep-b',
          ],
          family: LawFamily.Notes,
          subject: 'keep-a',
        },
      ],
      rules: [
        buildRule({
          factType: 'keeps',
          id: 'keep-b',
          statement: 'Keep each rule short and clear.',
        }),
        buildRule({
          factType: 'keeps',
          id: 'keep-a',
          statement: 'Keep each rule short and clear!',
        }),
      ],
    },
    {
      condition: 'when a statement is too short to weigh',
      notes: [],
      rules: [
        buildRule({
          factType: 'keeps',
          id: 'keep-b',
          statement: 'Keep it short.',
        }),
        buildRule({
          factType: 'keeps',
          id: 'keep-a',
          statement: 'Keep it short!',
        }),
      ],
    },
  ])(
    'should note two rules of one fact type that state nearly the same $condition',
    ({ notes, rules }) => {
      // Act
      const found = listNearDuplicateNotes(rules);

      // Assert
      expect(found).toStrictEqual(notes);
    },
  );
});

describe('listDefinitionFindings', () => {
  it('should find each word of a definition that names nothing', () => {
    // Act
    const findings = listDefinitionFindings([
      {
        concept: buildConceptRecord({
          id: 'code',
          preferred: 'code',
        }),
        terms: {
          names: new Set(),
          nothing: [
            'gizmo',
          ],
        },
      },
    ]);

    // Assert
    expect(findings).toStrictEqual([
      createFinding(LawFamily.Terms, FindingCode.DefinitionNamesNothing, {
        detail: [
          'gizmo',
        ],
        subject: 'code',
      }),
    ]);
  });

  it('should find nothing of a definition whose every word names a concept', () => {
    // Act
    const findings = listDefinitionFindings([
      {
        concept: buildConceptRecord({
          id: 'code',
          preferred: 'code',
        }),
        terms: {
          names: new Set([
            'test',
          ]),
          nothing: [],
        },
      },
    ]);

    // Assert
    expect(findings).toStrictEqual([]);
  });
});
