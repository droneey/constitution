import type { Finding } from '../../finding/value-objects';
import {
  createFinding,
  FindingCode,
  FindingReason,
  LawFamily,
  SHOWN_UTF16_UNITS,
} from '../../finding/value-objects';
import { presetsLayout } from '../../preset/value-objects';
import type { MarkerRecord } from '../value-objects';
import { MarkerPattern } from '../value-objects';

const listLayoutFindings = (markers: readonly MarkerRecord[]): readonly Finding[] =>
  markers.flatMap((marker) => {
    const pattern = MarkerPattern.listTexts(marker.pattern).join('\n').match(presetsLayout)?.[0];

    return [
      ...[
        ...marker.positives.map((fixture) => ({
          fixture,
          side: FindingReason.PosFixture,
        })),
        ...marker.negatives.map((fixture) => ({
          fixture,
          side: FindingReason.NegFixture,
        })),
      ]
        .filter(({ fixture }) => presetsLayout.test(fixture))
        .map(({ fixture, side }) => [
          fixture.slice(0, SHOWN_UTF16_UNITS),
          side,
        ]),
      ...(pattern === undefined
        ? []
        : [
            [
              pattern,
              FindingReason.Pattern,
            ],
          ]),
    ].map((detail) =>
      createFinding(LawFamily.Lints, FindingCode.LayoutRestated, {
        detail: [
          'marker',
          ...detail,
        ],
        subject: marker.id,
      }),
    );
  });

export { listLayoutFindings };
