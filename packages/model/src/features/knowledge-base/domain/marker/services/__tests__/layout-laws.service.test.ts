import { describe, expect, it } from 'bun:test';

import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { listLayoutFindings } from '../layout-laws.service';
import { readMarkerBook } from './marker-book.fixtures';

describe('listLayoutFindings', () => {
  it("should find each fixture and pattern of a marker that restates the presets' layout", () => {
    // Arrange
    const longFixture = `.droneey/constitution/presets.gen/${'deep/'.repeat(20)}x.md`;
    const buildRestated = prepareFinding(LawFamily.Lints, FindingCode.LayoutRestated);
    const { read } = readMarkerBook({
      core: `
        - { id: presets, glob: [src, .droneey/**], pos: [${longFixture}], neg: [src/a.ts] }
        - { id: generated, pos: [a.md], neg: [home/constitution/presets.gen/a.md] }
      `,
    });

    // Act
    const found = listLayoutFindings(read.markers);

    // Assert
    expect(found).toStrictEqual([
      buildRestated('presets', 'marker', longFixture.slice(0, 80), FindingReason.PosFixture),
      buildRestated('presets', 'marker', '.droneey', FindingReason.Pattern),
      buildRestated(
        'generated',
        'marker',
        'home/constitution/presets.gen/a.md',
        FindingReason.NegFixture,
      ),
    ]);
  });
});
