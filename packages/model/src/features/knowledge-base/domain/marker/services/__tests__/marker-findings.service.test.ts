import { describe, expect, it } from 'bun:test';

import { mapOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import { MarkerForm, writeVariable } from '../../../document/value-objects';
import { FindingCode, FindingReason } from '../../../finding/value-objects';
import { readMeanings } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { listMarkerFindings } from '../marker-findings.service';
import { markerOf, readMarkerBook } from './marker-book.fixtures';

const extWord = writeVariable('parameter.ext-word');

describe('listMarkerFindings', () => {
  it("should find every marker law the book's markers break", () => {
    // Arrange
    const { read, values } = readMarkerBook({
      markers: {
        core: [
          markerOf({
            concept: 'spoon',
            form: {
              glob: [
                writeVariable('marker.spoon'),
              ],
            },
            id: 'spoon.self',
            neg: [
              'a.txt',
            ],
            pos: [
              'a.spn',
            ],
          }),
          markerOf({
            concept: 'spoon',
            form: {
              event: 'stop',
            },
            id: 'spoon.stop',
          }),
        ],
        python: [
          markerOf({
            concept: 'py-file',
            form: {
              glob: [
                `**/*.${extWord}`,
              ],
            },
            id: 'py-file.ext',
            neg: [
              'a.py',
            ],
            pos: [
              'a.txt',
            ],
          }),
        ],
      },
      sets: {
        ruff: mapOf({
          'ext-word': mapOf({
            in: [
              'py-file',
            ],
            value: 'r/f',
          }),
        }),
      },
    });

    // Act
    const findings = listMarkerFindings(read, {
      trees: new Map(),
      values,
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.PositiveFixtureMissed,
        'spoon',
        'spoon.self',
        '1',
      ],
      [
        FindingCode.ReferenceCycle,
        'spoon.self',
        'spoon',
      ],
      [
        FindingCode.EventInCore,
        'spoon.stop',
        'spoon',
      ],
      [
        FindingCode.ValueMarksNothing,
        'ruff',
        'ext-word',
        'py-file.ext',
      ],
      [
        FindingCode.BadValue,
        'py-file.ext',
        FindingReason.GlobReadsNoAtom,
        MarkerForm.Glob,
        'ext-word',
      ],
    ]);
  });
});
