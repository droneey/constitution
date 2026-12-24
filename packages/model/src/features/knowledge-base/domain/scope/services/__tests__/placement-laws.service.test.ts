import { describe, expect, it } from 'bun:test';

import { RecordKind, ReferenceVia } from '../../../contents/value-objects';
import {
  buildContents,
  buildRecords,
} from '../../../contents/value-objects/__tests__/contents.fixtures';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { buildChapter, buildShelf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import {
  listMisplacedFindings,
  listScopeFindings,
  listWithImpliedFindings,
} from '../placement-laws.service';

const buildOutside = prepareFinding(LawFamily.Scope, FindingCode.RefersOutsideScope);

const buildMisplaced = prepareFinding(LawFamily.Books, FindingCode.Misplaced);

const buildImplied = prepareFinding(LawFamily.With, FindingCode.WithImplied);

const scopeRecords = buildRecords(
  {
    home: 'typescript',
    id: 'r',
    slice: '_code',
  },
  {
    home: 'react',
    id: 'component',
    kind: RecordKind.Concept,
  },
  {
    home: 'javascript',
    id: 'module',
    kind: RecordKind.Concept,
  },
  {
    home: 'javascript',
    id: 'page',
    kind: RecordKind.Concept,
    with: [
      'web',
    ],
  },
  {
    home: 'react',
    id: 'widget',
    kind: RecordKind.Concept,
    with: [
      'javascript',
      'python',
    ],
  },
);

describe('listScopeFindings', () => {
  it.each<{
    readonly concept: string;
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly rule?: string;
    readonly via?: ReferenceVia;
  }>([
    {
      concept: 'module',
      condition: 'the named record lies in a chapter the reader requires',
      found: [],
    },
    {
      concept: 'component',
      condition: 'the named record lies in a chapter the reader does not require',
      found: [
        buildOutside('r', 'bold', 'component', 'react'),
      ],
      via: ReferenceVia.Bold,
    },
    {
      concept: 'page',
      condition: "the reader's conditions do not hold the named record's with",
      found: [
        buildOutside('r', 'about', 'page', 'web'),
      ],
    },
    {
      concept: 'widget',
      condition:
        'the named record lies in a chapter the reader does not require and its with names one the reader holds and one it does not',
      found: [
        buildOutside('r', 'about', 'widget', 'react'),
        buildOutside('r', 'about', 'widget', 'python'),
      ],
    },
    {
      concept: 'component',
      condition: 'the field that names it is outside the law',
      found: [],
      via: ReferenceVia.Tightens,
    },
    {
      concept: 'ghost',
      condition: 'the named record is none of the book',
      found: [],
    },
    {
      concept: 'component',
      condition: 'the naming record is none of the book',
      found: [],
      rule: 'ghost',
    },
  ])(
    'should find a reference outside the scope when $condition',
    ({ concept, found, rule = 'r', via = ReferenceVia.About }) => {
      // Arrange
      const contents = buildContents({
        records: scopeRecords,
        references: [
          {
            from: {
              id: rule,
              kind: RecordKind.Rule,
            },
            to: {
              id: concept,
              kind: RecordKind.Concept,
            },
            via,
          },
        ],
      });

      // Act
      const findings = listScopeFindings(contents);

      // Assert
      expect(findings).toStrictEqual(found);
    },
  );
});

describe('listMisplacedFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly home?: string;
    readonly kind: RecordKind;
    readonly ruleConditions?: readonly string[];
    readonly with?: readonly string[];
  }>([
    {
      condition: 'its home is the most specific of its chapters',
      found: [],
      home: 'react',
      kind: RecordKind.Concept,
      with: [
        'web',
      ],
    },
    {
      condition: 'its with names a chapter of a higher rank than its home',
      found: [
        buildMisplaced('x', 'concept', 'web', 'react'),
      ],
      kind: RecordKind.Concept,
      with: [
        'react',
      ],
    },
    {
      condition: 'its with names a folder below its home',
      found: [
        buildMisplaced('x', 'fact-type', 'web', 'web-http'),
      ],
      kind: RecordKind.FactType,
      with: [
        'web-http',
      ],
    },
    {
      condition: "its rule's conditions name a chapter of a higher rank than its home",
      found: [
        buildMisplaced('x', 'entry', 'web', 'react'),
      ],
      kind: RecordKind.Entry,
      ruleConditions: [
        'react',
      ],
    },
    {
      condition: 'it is a rule, which the placement law places',
      found: [],
      kind: RecordKind.Rule,
      with: [
        'react',
      ],
    },
  ])('should find a record misplaced when $condition', ({ found, home = 'web', ...record }) => {
    // Arrange
    const contents = buildContents({
      records: buildRecords({
        ...record,
        home,
        id: 'x',
      }),
    });

    // Act
    const findings = listMisplacedFindings(contents);

    // Assert
    expect(findings).toStrictEqual(found);
  });
});

describe('listWithImpliedFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly home: string;
    readonly with: readonly string[];
  }>([
    {
      condition: 'its with names a chapter its home does not give',
      found: [],
      home: 'react',
      with: [
        'web',
      ],
    },
    {
      condition: 'its home requires a chapter its with names',
      found: [
        buildImplied('r', 'javascript', 'react'),
      ],
      home: 'react',
      with: [
        'javascript',
      ],
    },
    {
      condition: 'another item of its with requires one it names',
      found: [
        buildImplied('r', 'javascript', 'typescript'),
      ],
      home: 'web',
      with: [
        'typescript',
        'javascript',
      ],
    },
    {
      condition: "its with names its home's folder parent",
      found: [
        buildImplied('r', 'web', 'web-http'),
      ],
      home: 'web-http',
      with: [
        'web',
      ],
    },
    {
      condition: 'its home and another item each give the same item',
      found: [
        buildImplied('r', 'react', 'react'),
        buildImplied('r', 'typescript', 'react'),
      ],
      home: 'react',
      with: [
        'react',
        'typescript',
      ],
    },
    {
      condition: 'the chapter its with names requires itself, which implies nothing',
      found: [],
      home: 'web',
      with: [
        'loop',
      ],
    },
  ])('should find a with item implied when $condition', ({ found, ...record }) => {
    // Arrange
    const contents = buildContents({
      records: buildRecords({
        ...record,
        id: 'r',
      }),
      shelf: buildShelf({
        loop: buildChapter(1, [
          'loop',
        ]),
      }),
    });

    // Act
    const findings = listWithImpliedFindings(contents);

    // Assert
    expect(findings).toStrictEqual(found);
  });
});
