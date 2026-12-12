// Why: sets aside spec-found-from-its-units-path:
// a proof drives the published entries over book-standard and the acceptance fixtures,
// too slow for the unit and mutation runs, so it lives in tests/proofs, which test:proofs runs.

import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import type { Finding } from '@droneey/constitution-model';
import { FindingCode } from '@droneey/constitution-model';

import { FIXTURES } from './acceptance.fixtures';
import { declarationNames, readTriples } from './book-files.fixtures';
import { readBookReports, readDeclarationReports } from './checks.fixtures';

// Why: expected.yaml writes the fixture book's own ids bare,
// while a declaration's check writes them `<book>/<id>`.
const writeReport = (finding: Finding): string =>
  [
    finding.family,
    finding.code,
    finding.subject.replace(/^fixture\//, ''),
  ].join('|');

const reported: ReadonlySet<string> = new Set(
  [
    readBookReports(join(FIXTURES, 'book')),
    ...declarationNames.map(readDeclarationReports),
  ].flatMap((reports) =>
    [
      ...reports.findings,
      ...reports.notes,
    ].map(writeReport),
  ),
);

const passes = readTriples('passes').map((triple) => triple.join('|'));

const failing = [
  ...readTriples('findings'),
  ...readTriples('notes'),
  ...readTriples('bare'),
];

const listLawCodes = (triples: readonly (readonly string[])[]): ReadonlySet<string> =>
  new Set(triples.map(([family = '', code = '']) => `${family}|${code}`));

const listMissing = (wanted: Iterable<string>, held: ReadonlySet<string>): readonly string[] =>
  [
    ...wanted,
  ].filter((each) => !held.has(each));

describe('the records expected.yaml writes to meet each law', () => {
  it.each(passes)('should not report %s', (pass) => {
    // Act
    const isReported = reported.has(pass);

    // Assert
    expect(isReported).toBe(false);
  });

  it('should hold a passing record for every law code a failing case names', () => {
    // Act
    const missing = listMissing(listLawCodes(failing), listLawCodes(readTriples('passes')));

    // Assert
    expect(missing).toStrictEqual([]);
  });

  it('should hold a failing case for every law code a passing record names', () => {
    // Act
    const missing = listMissing(listLawCodes(readTriples('passes')), listLawCodes(failing));

    // Assert
    expect(missing).toStrictEqual([]);
  });

  it('should hold a failing case for every finding code', () => {
    // Act
    const missing = listMissing(
      Object.values(FindingCode),
      new Set(failing.map(([, code = '']) => code)),
    );

    // Assert
    expect(missing).toStrictEqual([]);
  });
});
