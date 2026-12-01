// Why: sets aside spec-found-from-its-units-path: a proof drives the published entries over book-standard and the
// acceptance fixtures, too slow for the unit and mutation runs, so it lives in tests/proofs, which test:proofs runs.

import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import { LawFamily } from '@droneey/constitution-model';

import { FIXTURES } from './acceptance.fixtures';
import { declarationNames, readTriples, Side } from './book-files.fixtures';
import { readBookReports } from './checks.fixtures';

// Why: a regex outside the shared core never runs, which the records law reports, so the markers law's findings on
// these markers' fixtures are left out of the compare.
const setAsideMarkers = new Set([
  'error.flagged',
  'error.multiline',
]);

const readBookFindings = (folder: string, side: Side, required?: readonly string[]): string[] =>
  readBookReports(folder, required)
    [side].filter(
      (finding) =>
        finding.family !== LawFamily.Markers || !setAsideMarkers.has(finding.detail[0] ?? ''),
    )
    .map((finding) =>
      [
        finding.family,
        finding.code,
        finding.subject,
      ].join('|'),
    )
    .sort();

// Why: a declaration is no part of a book, and another book's record is its own check's, so expected.yaml's
// declaration and `<book>:<chapter>` subjects are left to declaration-check.test.ts and to rival's case.
const readExpected = (key: string): string[] =>
  readTriples(key)
    .filter(
      ([, , subject = '']) =>
        !(declarationNames.includes(subject) || /^[a-z0-9-]+:[a-z0-9-]+$/.test(subject)),
    )
    // Why: a clash of values is judged in a declaration, in declaration-check.test.ts.
    .filter(([, code = '']) => code !== 'set-clash')
    .map((triple) => triple.join('|'))
    .sort();

describe('checking a book', () => {
  it.each<{
    readonly book: string;
    readonly condition: string;
    readonly findings: readonly string[];
    readonly required?: readonly string[];
    readonly side: Side;
  }>([
    {
      book: join(FIXTURES, 'book'),
      condition: 'when the fixture book is checked',
      findings: readExpected('findings'),
      side: Side.Findings,
    },
    {
      book: join(FIXTURES, 'book'),
      condition: 'when the fixture book is checked',
      findings: readExpected('notes'),
      side: Side.Notes,
    },
    {
      book: join(FIXTURES, 'bare'),
      condition: 'when the bare book is checked',
      findings: readExpected('bare'),
      side: Side.Findings,
    },
    {
      book: join(FIXTURES, 'rival'),
      // Why: rival's `sets` are its own records, which expected.yaml writes under the fixture book as `rival:core`.
      condition: 'when the rival book is checked',
      findings: [
        'S|refers-outside-scope|core',
      ],
      side: Side.Findings,
    },
    {
      book: '../book-standard',
      condition: 'when the standard book is checked',
      findings: [],
      side: Side.Findings,
    },
    {
      book: '../book-stryker-bun',
      condition: "when the book of the repository's Stryker setup is checked",
      findings: [],
      side: Side.Findings,
    },
    {
      book: '../@design/book',
      condition: 'when the book of the design packages is checked',
      findings: [],
      required: [
        '../book-standard',
      ],
      side: Side.Findings,
    },
    {
      book: '../../apps/docs/.droneey/constitution/books/docs',
      condition: "when the docs app's own book is checked",
      findings: [],
      required: [
        '../book-standard',
      ],
      side: Side.Findings,
    },
  ])('should give the expected $side $condition', ({ book, findings, required, side }) => {
    // Act
    const read = readBookFindings(book, side, required);

    // Assert
    expect(read).toStrictEqual([
      ...findings,
    ]);
  });
});
