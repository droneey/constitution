import { BookValues } from '../../contents/value-objects';
import { MarkerForm } from '../../document/value-objects';
import { PRESETS_FOLDER } from '../../preset/value-objects';
import { compareCodePoints } from '../../shared/utils';
import type { ChapterId } from '../../shelf/value-objects';
import { Shelf } from '../../shelf/value-objects';
import type { TreeRun } from '../value-objects';
import { MarkerRecord } from '../value-objects';
import type { ContentRun, ProjectFile } from './unit-marking.service';
import { UnitMarking } from './unit-marking.service';

/** Whether evidence is decided, or the texts it still needs are named. */
enum EvidenceStatus {
  Decided = 'decided',
  TextsNeeded = 'texts-needed',
}

/** A marker that marks some of a unit's files, and those files' paths. */
interface MarkerEvidence {
  readonly marker: string;
  readonly paths: readonly string[];
}

/** A chapter the unit does not hold, and each of its markers that marks some of the unit's files. */
interface ChapterEvidence {
  readonly chapter: ChapterId;
  readonly evidence: readonly MarkerEvidence[];
}

/**
 * What a unit's files show of its declaration: the paths whose texts a content marker still needs; or the chapters it
 * does not hold whose markers mark its files, the chapters it declares that no evidence covers, and the paths no glob
 * marker that applies in it marks.
 */
type Evidence =
  | {
      readonly status: EvidenceStatus.Decided;
      readonly undeclared: readonly ChapterEvidence[];
      readonly unevidenced: readonly ChapterId[];
      readonly unmarked: readonly string[];
    }
  | {
      readonly paths: readonly string[];
      readonly status: EvidenceStatus.TextsNeeded;
    };

// Why: evidence asks what a chapter's markers would mark were it declared, so every marker of the declared books is
// read, in any chapter or slice, as its fixtures are (MODEL, Marker).
const readEvidenceRun = (marking: UnitMarking, files: readonly ProjectFile[]): ContentRun =>
  UnitMarking.readContentRun(marking.contents, {
    files: files.filter(({ path }) => !UnitMarking.checkIsData(marking, path)),
    join: BookValues.createJoin(
      marking.contents,
      BookValues.listGlobMarkers(marking.contents, marking.markers, {
        held: marking.held,
        presetsFolder: PRESETS_FOLDER,
      }),
    ),
    markers: marking.markers,
  });

interface Mark {
  readonly marker: MarkerRecord;
  readonly path: string;
}

const listHomes = (marks: readonly Mark[]): ReadonlySet<ChapterId> =>
  new Set(marks.map(({ marker }) => marker.place.chapter));

const listChapterEvidence = (
  marks: readonly Mark[],
  chapter: ChapterId,
): readonly MarkerEvidence[] => {
  const own = marks.filter(({ marker }) => marker.place.chapter === chapter);

  return [
    ...new Set(own.map(({ marker }) => marker.id)),
  ]
    .sort(compareCodePoints)
    .map((marker) => ({
      marker,
      paths: [
        ...new Set(own.filter((mark) => mark.marker.id === marker).map(({ path }) => path)),
      ].sort(compareCodePoints),
    }));
};

const checkHasOwnMarker = (marking: UnitMarking, chapter: ChapterId): boolean =>
  marking.markers.some(
    (marker) =>
      marker.place.chapter === chapter &&
      (marker.pattern?.form === MarkerForm.Glob || MarkerRecord.checkIsContent(marker)),
  );

/**
 * Checks a unit's files against its declaration: each chapter it does not hold with the markers that mark its files,
 * each chapter it names with markers of its own that no evidenced chapter it holds covers, and each path no applying
 * glob marker marks; first, the paths whose texts a content marker of a chapter still open needs.
 */
const checkEvidence = (
  marking: UnitMarking,
  run: ContentRun,
  trees: ReadonlyMap<string, TreeRun>,
): Evidence => {
  const { contents, declaration, held } = marking;
  const { reach } = run;

  const closeHeld = (chapters: ReadonlySet<ChapterId>): ReadonlySet<ChapterId> =>
    Shelf.closeChapters(
      contents.shelf,
      [
        ...chapters,
      ].filter((chapter) => held.has(chapter)),
    );

  // Why: a join holds glob markers alone, so it marks no path by a marker of another form.
  const globMarks = reach.markers.flatMap((marker) =>
    reach.files
      .filter(({ path }) => reach.join.decideMarker(marker.id, path).isMarked)
      .map(({ path }) => ({
        marker,
        path,
      })),
  );
  const byGlobs = listHomes(globMarks);
  const covered = closeHeld(byGlobs);
  const needed = UnitMarking.listTextsNeeded({
    ...reach,
    markers: reach.markers.filter(({ place }) =>
      held.has(place.chapter)
        ? declaration.chapters.has(place.chapter) && !covered.has(place.chapter)
        : !byGlobs.has(place.chapter),
    ),
  });

  if (needed.length > 0) {
    return {
      paths: [
        ...new Set(needed),
      ].sort(compareCodePoints),
      status: EvidenceStatus.TextsNeeded,
    };
  }

  const marks = [
    ...globMarks,
    ...UnitMarking.listMarkedCases(contents, run.cases, trees),
  ];
  const evidenced = listHomes(marks);
  const closed = closeHeld(evidenced);

  return {
    status: EvidenceStatus.Decided,
    undeclared: [
      ...evidenced,
    ]
      .filter((chapter) => !held.has(chapter))
      .sort(compareCodePoints)
      .map((chapter) => ({
        chapter,
        evidence: listChapterEvidence(marks, chapter),
      })),
    unevidenced: [
      ...declaration.chapters,
    ]
      .filter((chapter) => !closed.has(chapter) && checkHasOwnMarker(marking, chapter))
      .sort(compareCodePoints),
    unmarked: reach.files
      .map(({ path }) => path)
      .filter(
        (path) => !marking.applying.some(({ id }) => marking.join.decideMarker(id, path).isMarked),
      )
      .sort(compareCodePoints),
  };
};

export type { ChapterEvidence, Evidence, MarkerEvidence };
export { checkEvidence, EvidenceStatus, readEvidenceRun };
