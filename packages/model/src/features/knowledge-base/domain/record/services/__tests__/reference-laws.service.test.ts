import { describe, expect, it } from 'bun:test';

import type { Reference } from '../../../contents/value-objects';
import { RecordKind, ReferenceVia } from '../../../contents/value-objects';
import { buildMarker } from '../../../contents/value-objects/__tests__/book-contents.fixtures';
import {
  buildContents,
  buildRecords,
} from '../../../contents/value-objects/__tests__/contents.fixtures';
import type { Finding } from '../../../finding/value-objects';
import { createFinding, FindingCode, LawFamily } from '../../../finding/value-objects';
import { listConceptlessFindings, listNothingFindings } from '../reference-laws.service';

const records = buildRecords(
  {
    home: 'core',
    id: 'keep-it',
  },
  {
    home: 'python',
    id: 'python',
    kind: RecordKind.Chapter,
  },
  {
    home: 'core',
    id: 'code',
    kind: RecordKind.Concept,
  },
);

describe('listNothingFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly reference: Reference;
  }>([
    {
      condition: 'the record it names is in the book',
      found: [],
      reference: {
        from: {
          id: 'keep-it',
          kind: RecordKind.Rule,
        },
        to: {
          id: 'code',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.About,
      },
    },
    {
      condition: 'a rule names no concept of the book',
      found: [
        {
          code: FindingCode.NamesNothing,
          detail: [
            'rule',
            'uses',
            'spoon',
          ],
          family: LawFamily.Terms,
          subject: 'keep-it',
        },
      ],
      reference: {
        from: {
          id: 'keep-it',
          kind: RecordKind.Rule,
        },
        to: {
          id: 'spoon',
          kind: RecordKind.Concept,
        },
        via: ReferenceVia.Uses,
      },
    },
    {
      condition: 'a rule names no fact type of the book',
      found: [
        {
          code: FindingCode.NamesNothing,
          detail: [
            'rule',
            'fact_type',
            'spoon-holds-soup',
          ],
          family: LawFamily.Terms,
          subject: 'keep-it',
        },
      ],
      reference: {
        from: {
          id: 'keep-it',
          kind: RecordKind.Rule,
        },
        to: {
          id: 'spoon-holds-soup',
          kind: RecordKind.FactType,
        },
        via: ReferenceVia.FactType,
      },
    },
    {
      condition: 'a chapter requires no chapter of the book',
      found: [
        {
          code: FindingCode.NamesNothing,
          detail: [
            'chapter',
            'requires',
            'ruby',
          ],
          family: LawFamily.Dependencies,
          subject: 'python',
        },
      ],
      reference: {
        from: {
          id: 'python',
          kind: RecordKind.Chapter,
        },
        to: {
          id: 'ruby',
          kind: RecordKind.Chapter,
        },
        via: ReferenceVia.Requires,
      },
    },
    {
      condition: 'a concept is read with no chapter of the book',
      found: [
        {
          code: FindingCode.NamesNothing,
          detail: [
            'concept',
            'with',
            'django',
          ],
          family: LawFamily.Parameters,
          subject: 'code',
        },
      ],
      reference: {
        from: {
          id: 'code',
          kind: RecordKind.Concept,
        },
        to: {
          id: 'django',
          kind: RecordKind.Chapter,
        },
        via: ReferenceVia.With,
      },
    },
    {
      condition: 'a marker reads no marker of the book',
      found: [
        {
          code: FindingCode.NamesNothing,
          detail: [
            'marker',
            'reference',
            'spoon.path',
          ],
          family: LawFamily.Parameters,
          subject: 'code.glob',
        },
      ],
      reference: {
        from: {
          id: 'code.glob',
          kind: RecordKind.Marker,
        },
        to: {
          id: 'spoon.path',
          kind: RecordKind.Marker,
        },
        via: ReferenceVia.Reference,
      },
    },
    {
      condition: 'a chapter names no preset entry of the book',
      found: [
        {
          code: FindingCode.NamesNothing,
          detail: [
            'chapter',
            'sets',
            'ruff#keep-it',
          ],
          family: LawFamily.Values,
          subject: 'python',
        },
      ],
      reference: {
        from: {
          id: 'python',
          kind: RecordKind.Chapter,
        },
        to: {
          id: 'ruff#keep-it',
          kind: RecordKind.Entry,
        },
        via: ReferenceVia.Sets,
      },
    },
    {
      condition: 'a chapter sets no parameter of the book',
      found: [
        {
          code: FindingCode.NamesNothing,
          detail: [
            'chapter',
            'sets',
            'max-lines',
          ],
          family: LawFamily.Values,
          subject: 'python',
        },
      ],
      reference: {
        from: {
          id: 'python',
          kind: RecordKind.Chapter,
        },
        to: {
          id: 'max-lines',
          kind: RecordKind.Parameter,
        },
        via: ReferenceVia.Sets,
      },
    },
    {
      condition: 'a rule tightens no rule of the book',
      found: [
        {
          code: FindingCode.NamesNothing,
          detail: [
            'rule',
            'tightens',
            'keep-gone',
          ],
          family: LawFamily.Names,
          subject: 'keep-it',
        },
      ],
      reference: {
        from: {
          id: 'keep-it',
          kind: RecordKind.Rule,
        },
        to: {
          id: 'keep-gone',
          kind: RecordKind.Rule,
        },
        via: ReferenceVia.Tightens,
      },
    },
    {
      condition: 'a rule reads no parameter of the book',
      found: [
        {
          code: FindingCode.NamesNothing,
          detail: [
            'rule',
            'statement',
            'max-lines',
          ],
          family: LawFamily.Parameters,
          subject: 'keep-it',
        },
      ],
      reference: {
        from: {
          id: 'keep-it',
          kind: RecordKind.Rule,
        },
        to: {
          id: 'max-lines',
          kind: RecordKind.Parameter,
        },
        via: ReferenceVia.Statement,
      },
    },
  ])('should find a reference that names nothing when $condition', ({ found, reference }) => {
    // Arrange
    const contents = buildContents({
      records,
      references: [
        reference,
      ],
    });

    // Act
    const findings = listNothingFindings(contents);

    // Assert
    expect(findings).toStrictEqual(found);
  });
});

describe('listConceptlessFindings', () => {
  it('should find a marker that writes no concept naming nothing', () => {
    // Arrange
    const marker = {
      ...buildMarker('feature.folder'),
      concept: undefined,
    };

    // Act
    const findings = listConceptlessFindings([
      marker,
      buildMarker('module.folder'),
    ]);

    // Assert
    expect(findings).toStrictEqual([
      createFinding(LawFamily.Terms, FindingCode.NamesNothing, {
        detail: [
          RecordKind.Marker,
          ReferenceVia.Concept,
          '',
        ],
        subject: 'feature.folder',
      }),
    ]);
  });
});
