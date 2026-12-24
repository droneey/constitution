import { describe, expect, it } from 'bun:test';

import type { FactTypeRecord } from '../../../fact-type/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import type { RuleRecord } from '../../../rule/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import {
  buildRule,
  buildRuleTerms,
  readBookWords,
  readConcept,
} from '../../value-objects/__tests__/vocabulary.fixtures';
import {
  listAboutFindings,
  listDefinitionFindings,
  listNearDuplicateNotes,
  listTermFindings,
  listWordFindings,
} from '../vocabulary-laws.service';

const buildTwoConcepts = prepareFinding(LawFamily.Words, FindingCode.WordNamesTwoConcepts);

const buildNotUsed = prepareFinding(LawFamily.About, FindingCode.AboutNotUsed);

const keepIt = buildRule({
  id: 'keep-it',
  statement: 'Keep it.',
});

const SERPENTS_APART = `
  - { id: snake, chapter: python, preferred: serpent }
  - { id: viper, chapter: javascript, preferred: serpent }
`;

describe('listWordFindings', () => {
  it.each<{
    readonly concepts: string;
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly rules?: readonly RuleRecord[];
  }>([
    {
      concepts: `
        - { id: code, preferred: code }
        - { id: function, kind-of: code, preferred: function, admitted: [Code] }
      `,
      condition: 'a concept admits the word its kin prefers',
      found: [
        prepareFinding(LawFamily.KinWords, FindingCode.AdmittedIsKinWord)(
          'function',
          'code',
          'code',
        ),
      ],
    },
    {
      concepts: `
        - { id: record-b, preferred: record }
        - { id: record-a, preferred: Record }
      `,
      condition: 'two concepts that meet in one place share a word',
      found: [
        buildTwoConcepts('record', 'record-a', 'record-b'),
      ],
    },
    {
      concepts: `
        - { id: record-a, admitted: [record] }
        - { id: record-b, preferred: record }
      `,
      condition: 'a concept that prefers no word admits the word another prefers',
      found: [
        buildTwoConcepts('record', 'record-a', 'record-b'),
      ],
    },
    {
      concepts: `
        - { id: code, preferred: code }
        - { id: function, kind-of: code, preferred: code, admitted: [routine] }
      `,
      condition: 'kin concepts prefer one word',
      found: [
        buildTwoConcepts('code', 'code', 'function'),
      ],
    },
    {
      concepts: `
        - { id: ts-record, chapter: typescript, preferred: record }
        - { id: js-record, chapter: javascript, preferred: record }
      `,
      condition: 'one of two concepts sees the other, which does not see it',
      found: [
        buildTwoConcepts('record', 'js-record', 'ts-record'),
      ],
    },
    {
      concepts: '[{ id: record-a }, { id: record-b }]',
      condition: 'two concepts that meet in one place prefer no word',
      found: [],
    },
    {
      concepts: SERPENTS_APART,
      condition: 'two concepts that meet in no place share a word',
      found: [],
    },
    {
      concepts: SERPENTS_APART,
      condition: 'two concepts that one rule sees share a word',
      found: [
        buildTwoConcepts('serpent', 'snake', 'viper'),
      ],
      rules: [
        buildRule({
          chapter: 'javascript',
          id: 'name-serpents',
          statement: 'Name each serpent.',
          with: [
            'python',
          ],
        }),
      ],
    },
    {
      concepts: SERPENTS_APART,
      condition: 'a rule sees only one of two concepts that meet in no place',
      found: [],
      rules: [
        buildRule({
          chapter: 'python',
          id: 'name-snakes',
          statement: 'Name each serpent.',
        }),
      ],
    },
    {
      concepts: `
        - { id: acme/record-a, preferred: record }
        - { id: record-b, preferred: record }
      `,
      condition: "a required book's concept and one of the book's own share a word",
      found: [
        buildTwoConcepts('record', 'acme/record-a', 'record-b'),
      ],
    },
    {
      concepts: `
        - { id: base/record-a, preferred: record }
        - { id: base/record-b, preferred: record }
      `,
      condition: "two required books' concepts share a word",
      found: [],
    },
  ])('should find each word of two concepts when $condition', ({ concepts, found, rules = [] }) => {
    // Act
    const findings = listWordFindings(readBookWords(concepts), rules);

    // Assert
    expect(findings).toStrictEqual(found);
  });
});

describe('listTermFindings', () => {
  it("should find the rule's bold terms that name nothing and its admitted words, and note its unmarked and ambiguous terms", () => {
    // Act
    const found = listTermFindings(
      keepIt,
      buildRuleTerms({
        admitted: [
          {
            concept: 'rule',
            word: 'norm',
          },
        ],
        ambiguous: [
          'record',
        ],
        nothing: [
          'ghost',
        ],
        unmarked: [
          'rule file',
        ],
      }),
    );

    // Assert
    expect(found).toStrictEqual({
      findings: [
        prepareFinding(LawFamily.Terms, FindingCode.BoldNamesNothing)('keep-it', 'ghost'),
        prepareFinding(LawFamily.Lints, FindingCode.AdmittedWord)('keep-it', 'norm', 'rule'),
      ],
      notes: [
        prepareFinding(LawFamily.Notes, FindingCode.TermUnmarked)('keep-it', 'rule file'),
        prepareFinding(LawFamily.Notes, FindingCode.WordSenseToCheck)('keep-it', 'record'),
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
    readonly concept: string;
    readonly condition: string;
    readonly factType?: string;
    readonly found: readonly Finding[];
    readonly role?: string;
    readonly uses: readonly string[];
  }>([
    {
      concept: 'code',
      condition: 'its role is none of its fact type, and its statement uses no kind of its concept',
      factType: 'calls',
      found: [
        prepareFinding(LawFamily.About, FindingCode.AboutNotRole)('keep-it', 'calls', 'callee'),
        buildNotUsed('keep-it', 'code'),
      ],
      role: 'callee',
      uses: [],
    },
    {
      concept: 'test',
      condition: 'its concept is no kind of the concept its role plays',
      factType: 'calls',
      found: [
        prepareFinding(LawFamily.About, FindingCode.AboutNotKind)('keep-it', 'test', 'function'),
      ],
      role: 'caller',
      uses: [
        'test',
      ],
    },
    {
      concept: 'function',
      condition: 'its concept plays its role and its statement uses it',
      factType: 'calls',
      found: [],
      role: 'caller',
      uses: [
        'function',
      ],
    },
    {
      concept: 'function',
      condition: 'it names a fact type and no role',
      factType: 'calls',
      found: [],
      uses: [
        'function',
      ],
    },
    {
      concept: 'code',
      condition: 'its statement uses a kind of its concept',
      found: [],
      uses: [
        'function',
      ],
    },
    {
      concept: 'function',
      condition: 'its statement uses only a genus of its concept',
      found: [
        buildNotUsed('keep-it', 'function'),
      ],
      uses: [
        'code',
      ],
    },
    {
      concept: 'ghost',
      condition: 'its concept is none of the book',
      factType: 'calls',
      found: [],
      role: 'caller',
      uses: [],
    },
  ])(
    "should find what a rule's about breaks when $condition",
    ({ concept, factType, found, role, uses }) => {
      // Arrange
      const words = readBookWords('[{ id: code }, { id: function, kind-of: code }, { id: test }]');

      // Act
      const findings = listAboutFindings(words, {
        factTypes: new Map([
          [
            'calls',
            calls,
          ],
        ]),
        rule: {
          ...keepIt,
          about: {
            concept,
            role,
          },
          factType,
        },
        uses: new Set(uses),
      });

      // Assert
      expect(findings).toStrictEqual(found);
    },
  );
});

const SHORT_AND_CLEAR = 'Keep each rule short and clear in every file!';

// Why: seventeen words two statements share,
// so one more word in one and two more in the other weigh them at 17/20.
const NATO =
  'Alpha bravo charlie delta echo foxtrot golf hotel india juliet kilo lima mike november oscar papa quebec';

const buildKeeping = (
  id: string,
  statement: string,
  fields: Partial<Pick<RuleRecord, 'factType' | 'tightens'>> = {},
): RuleRecord => ({
  ...buildRule({
    factType: 'keeps',
    id,
    statement,
  }),
  ...fields,
});

const keepA = buildKeeping('keep-a', SHORT_AND_CLEAR);

const buildKeepB = (fields: Parameters<typeof buildKeeping>[2] = {}): RuleRecord =>
  buildKeeping('keep-b', 'Keep each **rule** short and clear in every file.', fields);

const buildKeepC = (tightens: string): RuleRecord =>
  buildKeeping('keep-c', 'Name each module after the one thing it holds.', {
    tightens,
  });

const unlinked = [
  prepareFinding(LawFamily.Notes, FindingCode.NearDuplicateUnlinked)('keep-a', 'keep-b'),
];

describe('listNearDuplicateNotes', () => {
  it.each<{
    readonly condition: string;
    readonly notes: readonly Finding[];
    readonly rules: readonly RuleRecord[];
  }>([
    {
      condition: 'neither tightens the other',
      notes: unlinked,
      rules: [
        buildKeepB(),
        keepA,
      ],
    },
    {
      condition: "one's tightens run in a cycle that never reaches the other",
      notes: unlinked,
      rules: [
        buildKeepB({
          tightens: 'keep-c',
        }),
        buildKeepC('keep-b'),
        keepA,
      ],
    },
    {
      condition: 'one tightens the other',
      notes: [],
      rules: [
        buildKeepB({
          tightens: 'keep-a',
        }),
        keepA,
      ],
    },
    {
      condition: 'the later one tightens the earlier',
      notes: [],
      rules: [
        keepA,
        buildKeepB({
          tightens: 'keep-a',
        }),
      ],
    },
    {
      condition: 'one tightens the other through a third',
      notes: [],
      rules: [
        buildKeepB({
          tightens: 'keep-c',
        }),
        buildKeepC('keep-a'),
        keepA,
      ],
    },
    {
      condition: 'neither has a fact type',
      notes: [],
      rules: [
        buildKeepB({
          factType: undefined,
        }),
        {
          ...keepA,
          factType: undefined,
        },
      ],
    },
    {
      condition: 'their fact types differ',
      notes: [],
      rules: [
        buildKeepB({
          factType: 'other',
        }),
        keepA,
      ],
    },
    {
      condition: 'they differ in one word',
      notes: [],
      rules: [
        buildKeepB(),
        buildKeeping('keep-a', 'Kept each rule short and clear in every file.'),
      ],
    },
    {
      condition: 'they share just enough of their words',
      notes: unlinked,
      rules: [
        buildKeeping('keep-b', `${NATO} romeo.`),
        buildKeeping('keep-a', `${NATO} sierra tango.`),
      ],
    },
    {
      condition: 'each statement weighs just enough words',
      notes: unlinked,
      rules: [
        buildKeeping('keep-b', 'Keep each rule short and clear.'),
        buildKeeping('keep-a', 'Keep each rule short and clear!'),
      ],
    },
    {
      condition: 'a statement is too short to weigh',
      notes: [],
      rules: [
        buildKeeping('keep-b', 'Keep it short.'),
        buildKeeping('keep-a', 'Keep it short!'),
      ],
    },
  ])(
    'should note two rules of one fact type that state nearly the same when $condition',
    ({ notes, rules }) => {
      // Act
      const found = listNearDuplicateNotes(rules);

      // Assert
      expect(found).toStrictEqual(notes);
    },
  );
});

describe('listDefinitionFindings', () => {
  it('should find each word of a definition that names nothing, and none that names a concept', () => {
    // Act
    const findings = listDefinitionFindings([
      {
        concept: readConcept('{ id: code }'),
        terms: {
          names: new Set([
            'test',
          ]),
          nothing: [
            'gizmo',
          ],
        },
      },
    ]);

    // Assert
    expect(findings).toStrictEqual([
      prepareFinding(LawFamily.Terms, FindingCode.DefinitionNamesNothing)('code', 'gizmo'),
    ]);
  });
});
