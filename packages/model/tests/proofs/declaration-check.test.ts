// Why: sets aside spec-found-from-its-units-path:
// a proof drives the published entries over book-standard and the acceptance fixtures,
// too slow for the unit and mutation runs, so it lives in tests/proofs, which test:proofs runs.

import { describe, expect, it } from 'bun:test';

import { declarationNames, readTriples, Side } from './book-files.fixtures';
import { readDeclarationReports } from './checks.fixtures';

// Why: expected.yaml writes a clash of a parameter once, by the fixture book's own id;
// the model judges each declaration alone, its ids `<book>/<id>`,
// so a clash is compared by its parameter once.
const readClashSubject = (subject: string): string => subject.replace(/^fixture\//, '');

const readDeclarationFindings = (side: Side): string[] =>
  [
    ...new Set(
      declarationNames.flatMap((name) =>
        readDeclarationReports(name)[side].map((finding) =>
          [
            finding.family,
            finding.code,
            finding.code === 'set-clash' ? readClashSubject(finding.subject) : finding.subject,
          ].join('|'),
        ),
      ),
    ),
  ].sort();

const readExpected = (key: string): string[] =>
  [
    ...new Set(
      readTriples(key)
        .filter(
          ([, code = '', subject = '']) =>
            declarationNames.includes(subject) || code === 'set-clash',
        )
        .map((triple) => triple.join('|')),
    ),
  ].sort();

describe('checking a declaration', () => {
  it.each<{
    readonly findings: readonly string[];
    readonly side: Side;
  }>([
    {
      findings: readExpected('findings'),
      side: Side.Findings,
    },
    {
      findings: readExpected('notes'),
      side: Side.Notes,
    },
  ])(
    'should give the $side expected.yaml writes when the fixture declarations are checked',
    ({ findings, side }) => {
      // Act
      const read = readDeclarationFindings(side);

      // Assert
      expect(read).toStrictEqual([
        ...findings,
      ]);
    },
  );
});
