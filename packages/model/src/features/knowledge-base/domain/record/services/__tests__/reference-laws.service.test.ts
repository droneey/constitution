import { describe, expect, it } from 'bun:test';

import type { Reference } from '../../../contents/value-objects';
import { RecordKind, ReferenceVia } from '../../../contents/value-objects';
import { buildMarker } from '../../../contents/value-objects/__tests__/book-contents.fixtures';
import {
  buildContents,
  buildRecords,
  buildReference,
} from '../../../contents/value-objects/__tests__/contents.fixtures';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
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

const buildNothing = (family: LawFamily, subject: string, ...detail: readonly string[]): Finding =>
  prepareFinding(family, FindingCode.NamesNothing)(subject, ...detail);

describe('listNothingFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly reference: Reference;
  }>([
    {
      condition: 'the record it names is in the book',
      found: [],
      reference: buildReference('rule keep-it', ReferenceVia.About, 'concept code'),
    },
    {
      condition: 'a rule names no concept of the book',
      found: [
        buildNothing(LawFamily.Terms, 'keep-it', 'rule', 'uses', 'spoon'),
      ],
      reference: buildReference('rule keep-it', ReferenceVia.Uses, 'concept spoon'),
    },
    {
      condition: 'a rule names no fact type of the book',
      found: [
        buildNothing(LawFamily.Terms, 'keep-it', 'rule', 'fact_type', 'spoon-holds-soup'),
      ],
      reference: buildReference(
        'rule keep-it',
        ReferenceVia.FactType,
        'fact-type spoon-holds-soup',
      ),
    },
    {
      condition: 'a chapter requires no chapter of the book',
      found: [
        buildNothing(LawFamily.Dependencies, 'python', 'chapter', 'requires', 'ruby'),
      ],
      reference: buildReference('chapter python', ReferenceVia.Requires, 'chapter ruby'),
    },
    {
      condition: 'a concept is read with no chapter of the book',
      found: [
        buildNothing(LawFamily.Parameters, 'code', 'concept', 'with', 'django'),
      ],
      reference: buildReference('concept code', ReferenceVia.With, 'chapter django'),
    },
    {
      condition: 'a marker reads no marker of the book',
      found: [
        buildNothing(LawFamily.Parameters, 'code.glob', 'marker', 'reference', 'spoon.path'),
      ],
      reference: buildReference('marker code.glob', ReferenceVia.Reference, 'marker spoon.path'),
    },
    {
      condition: 'a chapter names no preset entry of the book',
      found: [
        buildNothing(LawFamily.Values, 'python', 'chapter', 'sets', 'ruff#keep-it'),
      ],
      reference: buildReference('chapter python', ReferenceVia.Sets, 'entry ruff#keep-it'),
    },
    {
      condition: 'a chapter sets no parameter of the book',
      found: [
        buildNothing(LawFamily.Values, 'python', 'chapter', 'sets', 'max-lines'),
      ],
      reference: buildReference('chapter python', ReferenceVia.Sets, 'parameter max-lines'),
    },
    {
      condition: 'a rule tightens no rule of the book',
      found: [
        buildNothing(LawFamily.Names, 'keep-it', 'rule', 'tightens', 'keep-gone'),
      ],
      reference: buildReference('rule keep-it', ReferenceVia.Tightens, 'rule keep-gone'),
    },
    {
      condition: 'a rule reads no parameter of the book',
      found: [
        buildNothing(LawFamily.Parameters, 'keep-it', 'rule', 'statement', 'max-lines'),
      ],
      reference: buildReference('rule keep-it', ReferenceVia.Statement, 'parameter max-lines'),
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
      buildNothing(LawFamily.Terms, 'feature.folder', 'marker', 'concept', ''),
    ]);
  });
});
