import { ConceptGraph } from '../../concept/value-objects';
import { listBoundRules } from '../../declaration/services';
import { MarkerForm } from '../../document/value-objects';
import type { Level } from '../../rule/value-objects';
import { compareCodePoints } from '../../shared/utils';
import type { ChapterId } from '../../shelf/value-objects';
import type { MarkerRecord, TreeRun } from '../value-objects';
import type { ContentRun } from './unit-marking.service';
import { UnitMarking } from './unit-marking.service';

/** What a marking is asked of: a file by its path from the unit's folder, or an event of a tool. */
enum SubjectKind {
  Event = 'event',
  Path = 'path',
}

/**
 * A file, with its text, none where the caller has not read it; or an event, by the name the tool that raises it
 * gives it, in that tool's chapter.
 */
type MarkingSubject =
  | {
      readonly chapter: ChapterId;
      readonly kind: SubjectKind.Event;
      readonly name: string;
    }
  | {
      readonly kind: SubjectKind.Path;
      readonly path: string;
      readonly text: string | undefined;
    };

/** How a subject is marked: left out by the declaration's `data`, its text needed, or marked. */
enum MarkingStatus {
  LeftOut = 'left-out',
  Marked = 'marked',
  TextNeeded = 'text-needed',
}

/** A concept a subject is an instance of or holds one of, and the markers that mark it there, its kinds' included. */
interface MarkedConcept {
  readonly concept: string;
  readonly markers: readonly string[];
}

/** A rule the unit binds that a marked concept brings, by its `about` concept, at its level in force. */
interface BroughtRule {
  readonly about: string;
  readonly level: Level;
  readonly rule: string;
}

/**
 * What marks a subject in a unit: nothing, since the declaration's `data` leaves it out; nothing yet, since a content
 * marker that applies there needs its text; or the concepts marked and the rules they bring.
 */
type Marking =
  | {
      readonly concepts: readonly MarkedConcept[];
      readonly rules: readonly BroughtRule[];
      readonly status: MarkingStatus.Marked;
    }
  | {
      readonly status: MarkingStatus.LeftOut;
    }
  | {
      readonly status: MarkingStatus.TextNeeded;
    };

/** A subject asked of, and what the content markers that apply in the unit run on its text. */
interface MarkingRun extends ContentRun {
  readonly subject: MarkingSubject;
}

const readMarkingRun = (marking: UnitMarking, subject: MarkingSubject): MarkingRun => ({
  ...UnitMarking.readContentRun(marking.contents, {
    files:
      subject.kind === SubjectKind.Path
        ? [
            subject,
          ]
        : [],
    join: marking.join,
    markers: marking.applying,
  }),
  subject,
});

const listMarkingMarkers = (
  marking: UnitMarking,
  run: MarkingRun,
  trees: ReadonlyMap<string, TreeRun>,
): readonly MarkerRecord[] => {
  const { subject } = run;

  if (subject.kind === SubjectKind.Event) {
    return marking.applying.filter(
      ({ pattern, place }) =>
        pattern?.form === MarkerForm.Event &&
        pattern.name === subject.name &&
        place.chapter === subject.chapter,
    );
  }

  return [
    // Why: the join holds the applying glob markers alone, so it marks no path by a marker of another form.
    ...marking.applying.filter(({ id }) => marking.join.decideMarker(id, subject.path).isMarked),
    ...UnitMarking.listMarkedCases(marking.contents, run.cases, trees).map(({ marker }) => marker),
  ];
};

const listMarkedConcepts = (
  marking: UnitMarking,
  markers: readonly MarkerRecord[],
): readonly MarkedConcept[] => {
  const pairs = markers.flatMap(({ concept, id }) =>
    concept === undefined
      ? []
      : [
          ...ConceptGraph.listKinds(marking.contents.concepts, concept),
        ].map(
          (each) =>
            [
              each,
              id,
            ] as const,
        ),
  );

  return [
    ...new Set(pairs.map(([concept]) => concept)),
  ]
    .sort(compareCodePoints)
    .map((concept) => ({
      concept,
      markers: [
        ...new Set(pairs.filter(([each]) => each === concept).map(([, id]) => id)),
      ].sort(compareCodePoints),
    }));
};

/**
 * Finds what marks a subject in a unit: the concepts its applying markers mark there, each with the markers that mark
 * it and its kinds', and the rules the unit binds that those concepts bring.
 */
const findConceptsMarking = (
  marking: UnitMarking,
  run: MarkingRun,
  trees: ReadonlyMap<string, TreeRun>,
): Marking => {
  const { subject } = run;

  if (subject.kind === SubjectKind.Path) {
    if (UnitMarking.checkIsData(marking, subject.path)) {
      return {
        status: MarkingStatus.LeftOut,
      };
    }

    if (UnitMarking.listTextsNeeded(run.reach).length > 0) {
      return {
        status: MarkingStatus.TextNeeded,
      };
    }
  }

  const concepts = listMarkedConcepts(marking, listMarkingMarkers(marking, run, trees));

  return {
    concepts,
    rules: listBoundRules(marking.contents, marking.declaration)
      .flatMap(({ level, rule }) => {
        // Stryker disable next-line OptionalChaining: every rule bound is one of the contents' rules
        const about = marking.contents.rules.get(rule)?.about;

        return concepts
          .filter(({ concept }) => concept === about)
          .map(({ concept }) => ({
            about: concept,
            level,
            rule,
          }));
      })
      .sort((a, b) => compareCodePoints(a.rule, b.rule)),
    status: MarkingStatus.Marked,
  };
};

export type { BroughtRule, MarkedConcept, Marking, MarkingSubject };
export { findConceptsMarking, MarkingStatus, readMarkingRun, SubjectKind };
