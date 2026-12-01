import { describe, expect, it } from 'bun:test';

import type { Reference } from '../../../contents/value-objects';
import { RecordKind, ReferenceVia } from '../../../contents/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { listOfCode } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { ChapterId } from '../../../shelf/value-objects';
import { listUseFindings } from '../use-laws.service';
import { useBook } from './use-laws.fixtures';

const buildReference = (
  from: readonly [
    RecordKind,
    string,
  ],
  to: readonly [
    RecordKind,
    string,
  ],
  via: ReferenceVia,
): Reference => ({
  from: {
    id: from[1],
    kind: from[0],
  },
  to: {
    id: to[1],
    kind: to[0],
  },
  via,
});

const references: readonly Reference[] = [
  buildReference(
    [
      RecordKind.Rule,
      'keep-it',
    ],
    [
      RecordKind.Concept,
      'code',
    ],
    ReferenceVia.About,
  ),
  buildReference(
    [
      RecordKind.Rule,
      'keep-it',
    ],
    [
      RecordKind.FactType,
      'calls',
    ],
    ReferenceVia.FactType,
  ),
  buildReference(
    [
      RecordKind.Rule,
      'keep-it',
    ],
    [
      RecordKind.Parameter,
      'width',
    ],
    ReferenceVia.Statement,
  ),
  buildReference(
    [
      RecordKind.Rule,
      'keep-it',
    ],
    [
      RecordKind.Concept,
      'module',
    ],
    ReferenceVia.Uses,
  ),
  buildReference(
    [
      RecordKind.Rule,
      'keep-it',
    ],
    [
      RecordKind.Marker,
      'unused.folder',
    ],
    ReferenceVia.Uses,
  ),
  buildReference(
    [
      RecordKind.Rule,
      'test-it',
    ],
    [
      RecordKind.Concept,
      'code',
    ],
    ReferenceVia.About,
  ),
  buildReference(
    [
      RecordKind.FactType,
      'calls',
    ],
    [
      RecordKind.Concept,
      'code',
    ],
    ReferenceVia.Role,
  ),
  buildReference(
    [
      RecordKind.Marker,
      'code.regex',
    ],
    [
      RecordKind.Concept,
      'code',
    ],
    ReferenceVia.Concept,
  ),
  buildReference(
    [
      RecordKind.Marker,
      'code.tree',
    ],
    [
      RecordKind.Concept,
      'code',
    ],
    ReferenceVia.Concept,
  ),
  buildReference(
    [
      RecordKind.Marker,
      'unused.folder',
    ],
    [
      RecordKind.Concept,
      'unused',
    ],
    ReferenceVia.Concept,
  ),
  buildReference(
    [
      RecordKind.Marker,
      'hook.folder',
    ],
    [
      RecordKind.Concept,
      'hook',
    ],
    ReferenceVia.Concept,
  ),
  buildReference(
    [
      RecordKind.Marker,
      'code.regex',
    ],
    [
      RecordKind.Parameter,
      'ext',
    ],
    ReferenceVia.Pattern,
  ),
  buildReference(
    [
      RecordKind.Chapter,
      'core',
    ],
    [
      RecordKind.Parameter,
      'spare',
    ],
    ReferenceVia.Sets,
  ),
  buildReference(
    [
      RecordKind.Rule,
      'name-it',
    ],
    [
      RecordKind.Concept,
      'hook',
    ],
    ReferenceVia.About,
  ),
];

const unusedConcept: Finding = {
  code: FindingCode.RecordUnused,
  detail: [
    RecordKind.Concept,
  ],
  family: LawFamily.Books,
  subject: 'unused',
};

const unusedParameter: Finding = {
  code: FindingCode.RecordUnused,
  detail: [
    RecordKind.Parameter,
  ],
  family: LawFamily.Books,
  subject: 'spare',
};

const unusedMarker: Finding = {
  code: FindingCode.RecordUnused,
  detail: [
    RecordKind.Marker,
  ],
  family: LawFamily.Books,
  subject: 'unused.folder',
};

const misplacedMarker: Finding = {
  code: FindingCode.RecordMisplaced,
  detail: [
    RecordKind.Marker,
    ChapterId.create('core'),
  ],
  family: LawFamily.Books,
  subject: 'code.tree',
};

describe('listUseFindings', () => {
  it('should find each record no rule uses', () => {
    // Act
    const findings = listUseFindings(useBook, references);

    // Assert
    expect(listOfCode(findings, FindingCode.RecordUnused)).toStrictEqual([
      unusedConcept,
      unusedParameter,
      unusedMarker,
    ]);
  });

  it('should find each record used only from a slice it does not lie in', () => {
    // Act
    const findings = listUseFindings(useBook, references);

    // Assert
    expect(listOfCode(findings, FindingCode.RecordMisplaced)).toStrictEqual([
      {
        code: FindingCode.RecordMisplaced,
        detail: [
          RecordKind.FactType,
          'core:code',
        ],
        family: LawFamily.Books,
        subject: 'calls',
      },
      {
        code: FindingCode.RecordMisplaced,
        detail: [
          RecordKind.Parameter,
          'core:code',
        ],
        family: LawFamily.Books,
        subject: 'width',
      },
      misplacedMarker,
    ]);
  });

  it('should find a record unused when only a record that uses none, a parameter, names it', () => {
    // Act
    const findings = listUseFindings(useBook, [
      ...references,
      buildReference(
        [
          RecordKind.Parameter,
          'width',
        ],
        [
          RecordKind.Concept,
          'unused',
        ],
        ReferenceVia.Statement,
      ),
    ]);

    // Assert
    expect(listOfCode(findings, FindingCode.RecordUnused)).toStrictEqual([
      unusedConcept,
      unusedParameter,
      unusedMarker,
    ]);
  });
});
