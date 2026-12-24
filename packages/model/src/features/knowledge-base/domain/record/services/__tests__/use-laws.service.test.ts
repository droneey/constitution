import { describe, expect, it } from 'bun:test';

import type { Reference } from '../../../contents/value-objects';
import { ReferenceVia } from '../../../contents/value-objects';
import { buildReference } from '../../../contents/value-objects/__tests__/contents.fixtures';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import {
  listOfCode,
  prepareFinding,
} from '../../../finding/value-objects/__tests__/finding.fixtures';
import { listUseFindings } from '../use-laws.service';
import { useBook } from './use-laws.fixtures';

const references: readonly Reference[] = [
  buildReference('rule keep-it', ReferenceVia.About, 'concept code'),
  buildReference('rule keep-it', ReferenceVia.FactType, 'fact-type calls'),
  buildReference('rule keep-it', ReferenceVia.Statement, 'parameter width'),
  buildReference('rule keep-it', ReferenceVia.Uses, 'concept module'),
  buildReference('rule keep-it', ReferenceVia.Uses, 'marker unused.folder'),
  buildReference('rule test-it', ReferenceVia.About, 'concept code'),
  buildReference('fact-type calls', ReferenceVia.Role, 'concept code'),
  buildReference('marker code.regex', ReferenceVia.Concept, 'concept code'),
  buildReference('marker code.tree', ReferenceVia.Concept, 'concept code'),
  buildReference('marker unused.folder', ReferenceVia.Concept, 'concept unused'),
  buildReference('marker hook.folder', ReferenceVia.Concept, 'concept hook'),
  buildReference('marker code.regex', ReferenceVia.Pattern, 'parameter ext'),
  buildReference('chapter core', ReferenceVia.Sets, 'parameter spare'),
  buildReference('rule name-it', ReferenceVia.About, 'concept hook'),
];
const buildUnused = prepareFinding(LawFamily.Books, FindingCode.RecordUnused);

const buildMisplaced = prepareFinding(LawFamily.Books, FindingCode.RecordMisplaced);

const unused = [
  buildUnused('unused', 'concept'),
  buildUnused('spare', 'parameter'),
  buildUnused('unused.folder', 'marker'),
];

describe('listUseFindings', () => {
  it.each<{
    readonly condition: string;
    readonly more: readonly Reference[];
  }>([
    {
      condition: 'no rule uses',
      more: [],
    },
    {
      condition: 'only a record that uses none, a parameter, names',
      more: [
        buildReference('parameter width', ReferenceVia.Statement, 'concept unused'),
      ],
    },
  ])('should find each record unused that $condition', ({ more }) => {
    // Act
    const findings = listUseFindings(useBook, [
      ...references,
      ...more,
    ]);

    // Assert
    expect(listOfCode(findings, FindingCode.RecordUnused)).toStrictEqual(unused);
  });

  it('should find each record used only from a slice it does not lie in', () => {
    // Act
    const findings = listUseFindings(useBook, references);

    // Assert
    expect(listOfCode(findings, FindingCode.RecordMisplaced)).toStrictEqual([
      buildMisplaced('calls', 'fact-type', 'core:code'),
      buildMisplaced('width', 'parameter', 'core:code'),
      buildMisplaced('code.tree', 'marker', 'core'),
    ]);
  });
});
