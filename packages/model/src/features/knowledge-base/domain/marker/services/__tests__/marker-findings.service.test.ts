import { describe, expect, it } from 'bun:test';

import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { listMarkerFindings } from '../marker-findings.service';
import { readMarkerBook } from './marker-book.fixtures';

describe('listMarkerFindings', () => {
  it("should find every marker law the book's markers break", () => {
    // Arrange
    const { read, values } = readMarkerBook(
      {
        core: `
          - { id: spoon.self, concept: spoon, glob: ["\${marker.spoon}"], pos: [a.spn], neg: [a.txt] }
          - { id: spoon.stop, concept: spoon, event: stop }
        `,
        python: `
          - { id: py-file.ext, concept: py-file, glob: ["**/*.\${parameter.ext-word}"], pos: [a.txt], neg: [a.py] }
        `,
      },
      {
        ruff: '{ ext-word: { value: r/f, in: [py-file] } }',
      },
    );

    // Act
    const findings = listMarkerFindings(read, {
      trees: new Map(),
      values,
    });

    // Assert
    expect(findings).toStrictEqual([
      prepareFinding(LawFamily.Markers, FindingCode.PositiveFixtureMissed)(
        'spoon',
        'spoon.self',
        '1',
      ),
      prepareFinding(LawFamily.Marking, FindingCode.ReferenceCycle)('spoon.self', 'spoon'),
      prepareFinding(LawFamily.Marking, FindingCode.EventInCore)('spoon.stop', 'spoon'),
      prepareFinding(LawFamily.Marking, FindingCode.ValueMarksNothing)(
        'ruff',
        'ext-word',
        'py-file.ext',
      ),
      prepareFinding(LawFamily.Records, FindingCode.BadValue)(
        'py-file.ext',
        FindingReason.GlobReadsNoAtom,
        'glob',
        'ext-word',
      ),
    ]);
  });
});
