import { describe, expect, it } from 'bun:test';

import type { Reference } from '../../../contents/value-objects';
import { RecordKind, ReferenceVia } from '../../../contents/value-objects';
import type { RecordOf } from '../../../contents/value-objects/__tests__/contents.fixtures';
import {
  buildContents,
  buildRecords,
} from '../../../contents/value-objects/__tests__/contents.fixtures';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { buildChapter, buildShelf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import {
  listMisplacedFindings,
  listScopeFindings,
  listWithImpliedFindings,
} from '../placement-laws.service';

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
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly reference: Reference;
  }>([
    {
      condition: 'when the named record lies in a chapter the reader requires',
      found: [],
      reference: {
        from: {
          id: 'r',
          kind: RecordKind.Rule,
        },
        to: {
          id: 'module',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.About,
      },
    },
    {
      condition: 'when the named record lies in a chapter the reader does not require',
      found: [
        {
          code: FindingCode.RefersOutsideScope,
          detail: [
            'bold',
            'component',
            'react',
          ],
          family: LawFamily.Scope,
          subject: 'r',
        },
      ],
      reference: {
        from: {
          id: 'r',
          kind: RecordKind.Rule,
        },
        to: {
          id: 'component',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.Bold,
      },
    },
    {
      condition: "when the reader's conditions do not hold the named record's with",
      found: [
        {
          code: FindingCode.RefersOutsideScope,
          detail: [
            'about',
            'page',
            'web',
          ],
          family: LawFamily.Scope,
          subject: 'r',
        },
      ],
      reference: {
        from: {
          id: 'r',
          kind: RecordKind.Rule,
        },
        to: {
          id: 'page',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.About,
      },
    },
    {
      condition:
        'when the named record lies in a chapter the reader does not require and its with names one the reader holds and one it does not',
      found: [
        {
          code: FindingCode.RefersOutsideScope,
          detail: [
            'about',
            'widget',
            'react',
          ],
          family: LawFamily.Scope,
          subject: 'r',
        },
        {
          code: FindingCode.RefersOutsideScope,
          detail: [
            'about',
            'widget',
            'python',
          ],
          family: LawFamily.Scope,
          subject: 'r',
        },
      ],
      reference: {
        from: {
          id: 'r',
          kind: RecordKind.Rule,
        },
        to: {
          id: 'widget',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.About,
      },
    },
    {
      condition: 'when the field that names it is outside the law',
      found: [],
      reference: {
        from: {
          id: 'r',
          kind: RecordKind.Rule,
        },
        to: {
          id: 'component',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.Tightens,
      },
    },
    {
      condition: 'when the named record is none of the book',
      found: [],
      reference: {
        from: {
          id: 'r',
          kind: RecordKind.Rule,
        },
        to: {
          id: 'ghost',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.About,
      },
    },
    {
      condition: 'when the naming record is none of the book',
      found: [],
      reference: {
        from: {
          id: 'ghost',
          kind: RecordKind.Rule,
        },
        to: {
          id: 'component',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.About,
      },
    },
  ])('should find a reference outside the scope $condition', ({ found, reference }) => {
    // Arrange
    const contents = buildContents({
      records: scopeRecords,
      references: [
        reference,
      ],
    });

    // Act
    const findings = listScopeFindings(contents);

    // Assert
    expect(findings).toStrictEqual(found);
  });
});

describe('listMisplacedFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly record: RecordOf;
  }>([
    {
      condition: 'when its home is the most specific of its chapters',
      found: [],
      record: {
        home: 'react',
        id: 'ok',
        kind: RecordKind.Concept,
        with: [
          'web',
        ],
      },
    },
    {
      condition: 'when its with names a chapter of a higher rank than its home',
      found: [
        {
          code: FindingCode.Misplaced,
          detail: [
            'concept',
            'web',
            'react',
          ],
          family: LawFamily.Books,
          subject: 'up',
        },
      ],
      record: {
        home: 'web',
        id: 'up',
        kind: RecordKind.Concept,
        with: [
          'react',
        ],
      },
    },
    {
      condition: 'when its with names a folder below its home',
      found: [
        {
          code: FindingCode.Misplaced,
          detail: [
            'fact-type',
            'web',
            'web-http',
          ],
          family: LawFamily.Books,
          subject: 'deeper',
        },
      ],
      record: {
        home: 'web',
        id: 'deeper',
        kind: RecordKind.FactType,
        with: [
          'web-http',
        ],
      },
    },
    {
      condition: "when its rule's conditions name a chapter of a higher rank than its home",
      found: [
        {
          code: FindingCode.Misplaced,
          detail: [
            'entry',
            'web',
            'react',
          ],
          family: LawFamily.Books,
          subject: 'conditioned',
        },
      ],
      record: {
        home: 'web',
        id: 'conditioned',
        kind: RecordKind.Entry,
        ruleConditions: [
          'react',
        ],
      },
    },
    {
      condition: 'when it is a rule, which the placement law places',
      found: [],
      record: {
        home: 'web',
        id: 'up',
        slice: '_code',
        with: [
          'react',
        ],
      },
    },
  ])('should find a record misplaced $condition', ({ found, record }) => {
    // Arrange
    const contents = buildContents({
      records: buildRecords(record),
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
    readonly record: RecordOf;
  }>([
    {
      condition: 'when its with names a chapter its home does not give',
      found: [],
      record: {
        home: 'react',
        id: 'ok',
        slice: '_code',
        with: [
          'web',
        ],
      },
    },
    {
      condition: 'when its home requires a chapter its with names',
      found: [
        {
          code: FindingCode.WithImplied,
          detail: [
            'javascript',
            'react',
          ],
          family: LawFamily.With,
          subject: 'own',
        },
      ],
      record: {
        home: 'react',
        id: 'own',
        slice: '_code',
        with: [
          'javascript',
        ],
      },
    },
    {
      condition: 'when another item of its with requires one it names',
      found: [
        {
          code: FindingCode.WithImplied,
          detail: [
            'javascript',
            'typescript',
          ],
          family: LawFamily.With,
          subject: 'pair',
        },
      ],
      record: {
        home: 'web',
        id: 'pair',
        slice: '_code',
        with: [
          'typescript',
          'javascript',
        ],
      },
    },
    {
      condition: "when its with names its home's folder parent",
      found: [
        {
          code: FindingCode.WithImplied,
          detail: [
            'web',
            'web-http',
          ],
          family: LawFamily.With,
          subject: 'parent',
        },
      ],
      record: {
        home: 'web-http',
        id: 'parent',
        slice: '_code',
        with: [
          'web',
        ],
      },
    },
    {
      condition: 'when its home and another item each give the same item',
      found: [
        {
          code: FindingCode.WithImplied,
          detail: [
            'react',
            'react',
          ],
          family: LawFamily.With,
          subject: 'twice',
        },
        {
          code: FindingCode.WithImplied,
          detail: [
            'typescript',
            'react',
          ],
          family: LawFamily.With,
          subject: 'twice',
        },
      ],
      record: {
        home: 'react',
        id: 'twice',
        slice: '_code',
        with: [
          'react',
          'typescript',
        ],
      },
    },
  ])('should find a with item implied $condition', ({ found, record }) => {
    // Arrange
    const contents = buildContents({
      records: buildRecords(record),
    });

    // Act
    const findings = listWithImpliedFindings(contents);

    // Assert
    expect(findings).toStrictEqual(found);
  });

  it('should find no with item implied by itself when its chapter requires itself', () => {
    // Arrange
    const contents = buildContents({
      records: buildRecords({
        home: 'web',
        id: 'loop',
        slice: '_code',
        with: [
          'loop',
        ],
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
    expect(findings).toStrictEqual([]);
  });
});
