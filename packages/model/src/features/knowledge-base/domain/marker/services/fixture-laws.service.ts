import { BookValues } from '../../contents/value-objects';
import { MarkerForm, RecordField } from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import { createFinding, FindingCode, LawFamily, writeFindingId } from '../../finding/value-objects';
import {
  PRESETS_FOLDER,
  presetsVariable,
  RENAMED_PRESETS_FOLDER,
} from '../../preset/value-objects';
import type { MarkerPattern, MarkerRecord, TreeRun } from '../value-objects';
import { FixtureOutcome, RegexMarker } from '../value-objects';
import { renderContent } from './content-pattern.service';

// Why: an event is raised by its tool, so no fixture runs on it.
type FixturePattern = Exclude<
  MarkerPattern,
  {
    readonly form: MarkerForm.Event;
  }
>;

interface FixtureCase {
  readonly index: string;
  readonly isPositive: boolean;
  readonly outcome: FixtureOutcome;
}

const outcomeNotRun = FixtureOutcome.Error;

const answerNotRun = (): FixtureOutcome => outcomeNotRun;

const decideOutcome = (decision: { readonly isMarked: boolean }): FixtureOutcome =>
  decision.isMarked ? FixtureOutcome.Marked : FixtureOutcome.Unmarked;

const createFixtureFinding = (code: FindingCode, marker: MarkerRecord, detail: string): Finding =>
  createFinding(LawFamily.Markers, code, {
    detail: [
      marker.id,
      detail,
    ],
    subject: writeFindingId(marker.concept),
  });

const pairOutcomes = ({
  negatives,
  positives,
  suffix = '',
}: {
  readonly negatives: readonly FixtureOutcome[];
  readonly positives: readonly FixtureOutcome[];
  readonly suffix?: string;
}): FixtureCase[] => [
  ...positives.map((outcome, index) => ({
    index: `${index + 1}${suffix}`,
    isPositive: true,
    outcome,
  })),
  ...negatives.map((outcome, index) => ({
    index: `${index + 1}${suffix}`,
    isPositive: false,
    outcome,
  })),
];

const runRegex = (regex: string, marker: MarkerRecord): FixtureCase[] => {
  const markText = (text: string): FixtureOutcome => {
    const isMarked = RegexMarker.checkMarks({
      pattern: regex,
      text,
    });

    return isMarked === undefined
      ? outcomeNotRun
      : decideOutcome({
          isMarked,
        });
  };

  return pairOutcomes({
    negatives: marker.negatives.map(markText),
    positives: marker.positives.map(markText),
  });
};

const runGlobs = (
  values: BookValues,
  read: {
    readonly folder: string;
    readonly marker: MarkerRecord;
    readonly markers: readonly MarkerRecord[];
  },
  suffix: string,
): FixtureCase[] => {
  const join = BookValues.createJoin(
    values,
    BookValues.listGlobMarkers(values, read.markers, {
      held: new Set(),
      presetsFolder: read.folder,
    }),
  );

  const markPath = (path: string): FixtureOutcome =>
    decideOutcome(
      join.decideMarker({
        marker: read.marker.id,
        path: path.replaceAll(presetsVariable, read.folder),
      }),
    );

  return pairOutcomes({
    negatives: read.marker.negatives.map(markPath),
    positives: read.marker.positives.map(markPath),
    suffix,
  });
};

const runGlobMarker = (
  values: BookValues,
  read: {
    readonly globs: readonly string[];
    readonly marker: MarkerRecord;
    readonly markers: readonly MarkerRecord[];
  },
): FixtureCase[] | undefined => {
  const { globs, marker } = read;
  const conditions = BookValues.getMarkerConditions(values, marker);
  const isResolved =
    globs.length > 0 &&
    globs.every(
      (glob) =>
        BookValues.renderPattern(values, glob, {
          conditions,
          declared: conditions,
          isGlob: true,
        }) !== undefined,
    );
  const isThroughPresets = [
    ...globs,
    ...marker.positives,
    ...marker.negatives,
  ].some((text) => text.includes(presetsVariable));

  if (!isResolved) {
    return;
  }

  return [
    ...runGlobs(
      values,
      {
        folder: PRESETS_FOLDER,
        marker,
        markers: read.markers,
      },
      '',
    ),
    ...(isThroughPresets
      ? runGlobs(
          values,
          {
            folder: RENAMED_PRESETS_FOLDER,
            marker,
            markers: read.markers,
          },
          ' renamed',
        )
      : []),
  ];
};

const runMarker = (
  values: BookValues,
  read: {
    readonly marker: MarkerRecord;
    readonly markers: readonly MarkerRecord[];
    readonly pattern: FixturePattern | undefined;
    readonly trees: ReadonlyMap<string, TreeRun>;
  },
): FixtureCase[] => {
  const { marker, pattern } = read;
  const notRun = pairOutcomes({
    negatives: marker.negatives.map(answerNotRun),
    positives: marker.positives.map(answerNotRun),
  });

  switch (pattern?.form) {
    case MarkerForm.Glob:
      return (
        runGlobMarker(values, {
          globs: pattern.globs,
          marker,
          markers: read.markers,
        }) ?? notRun
      );
    case MarkerForm.Regex: {
      const regex = renderContent(values, marker, pattern.regex);

      return regex === undefined ? notRun : runRegex(regex, marker);
    }
    case MarkerForm.TreeSitter: {
      const run = read.trees.get(marker.id);

      return run === undefined
        ? notRun
        : pairOutcomes({
            negatives: run.negatives,
            positives: run.positives,
          });
    }
    case undefined:
      return notRun;
  }
};

const listOutcomeFindings = (marker: MarkerRecord, run: FixtureCase): readonly Finding[] => {
  const { index, isPositive } = run;
  const side = isPositive ? RecordField.Pos : RecordField.Neg;

  switch (run.outcome) {
    case FixtureOutcome.Error:
      return [
        createFixtureFinding(FindingCode.FixtureNotRun, marker, `${side}[${index}]`),
      ];
    case FixtureOutcome.Marked:
      return isPositive
        ? []
        : [
            createFixtureFinding(FindingCode.NegativeFixtureMatched, marker, index),
          ];
    case FixtureOutcome.Unmarked:
      return isPositive
        ? [
            createFixtureFinding(FindingCode.PositiveFixtureMissed, marker, index),
          ]
        : [];
  }
};

interface FixtureRead {
  readonly markers: readonly MarkerRecord[];
  readonly own: readonly MarkerRecord[];
  readonly trees: ReadonlyMap<string, TreeRun>;
}

// Why: a required book's markers are its author's to prove, so only the book's own run their samples,
// whatever book gives the concept they find.
const listFixtureFindings = (values: BookValues, read: FixtureRead): readonly Finding[] =>
  read.own.flatMap((marker) => {
    const { pattern } = marker;

    if (pattern?.form === MarkerForm.Event) {
      return [];
    }

    const missingSides = [
      ...(marker.fixtureCounts.positives === 0
        ? [
            RecordField.Pos,
          ]
        : []),
      ...(marker.fixtureCounts.negatives === 0
        ? [
            RecordField.Neg,
          ]
        : []),
    ].map((side) => createFixtureFinding(FindingCode.MarkerWithoutFixtures, marker, side));
    const missingGrammars = read.trees.get(marker.id)?.missingGrammars ?? [];

    if (missingGrammars.length > 0) {
      return [
        ...missingSides,
        ...missingGrammars.map((grammar) =>
          createFixtureFinding(FindingCode.GrammarMissing, marker, grammar),
        ),
      ];
    }

    return [
      ...missingSides,
      ...runMarker(values, {
        marker,
        markers: read.markers,
        pattern,
        trees: read.trees,
      }).flatMap((outcome) => listOutcomeFindings(marker, outcome)),
    ];
  });

export { listFixtureFindings };
