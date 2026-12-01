import { BookValues } from '../../contents/value-objects';
import { Declaration } from '../../declaration/value-objects';
import { MarkerForm } from '../../document/value-objects';
import { PRESETS_FOLDER } from '../../preset/value-objects';
import { RecordId } from '../../record/value-objects';
import { compareCodePoints } from '../../shared/utils';
import { ChapterId, Shelf } from '../../shelf/value-objects';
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
 * does not hold whose markers mark its files, none of a book's chapter it turns off, the chapters it declares or turns
 * off that no evidence covers, and the paths no glob marker that applies in it marks.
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
// read, in any chapter or slice, as its fixtures are; a file `exclude` leaves out, or one the generator
// writes, is no evidence of the project.
const readEvidenceRun = (marking: UnitMarking, files: readonly ProjectFile[]): ContentRun =>
  UnitMarking.readContentRun(marking.contents, {
    files: files.filter(
      ({ path }) =>
        !(UnitMarking.checkIsExcluded(marking, path) || UnitMarking.checkIsGenerated(path)),
    ),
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

const checkEvidence = (
  marking: UnitMarking,
  run: ContentRun,
  trees: ReadonlyMap<string, TreeRun>,
): Evidence => {
  const { contents, declaration, held } = marking;
  const { reach } = run;
  // Why: a chapter turned off is named as one declared is, so it too needs evidence.
  const named = new Set([
    ...declaration.chapters,
    ...ChapterId.readAll(declaration.offChapters.map(({ chapter }) => chapter)),
  ]);

  const closeHeld = (chapters: ReadonlySet<ChapterId>): ReadonlySet<ChapterId> =>
    Shelf.closeChapters(
      contents.shelf,
      [
        ...chapters,
      ].filter((chapter) => held.has(chapter)),
    );

  const globMarks = reach.markers.flatMap((marker) =>
    reach.files
      .filter(
        ({ path }) =>
          reach.join.decideMarker({
            marker: marker.id,
            path,
          }).isMarked,
      )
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
        ? named.has(place.chapter) && !covered.has(place.chapter)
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
  // Why: a book's chapter turned off is no chapter of the unit, so its markers show no undeclared chapter.
  const shown = marks.filter(
    ({ marker }) =>
      !Declaration.checkIsAmong(declaration.offChapters, {
        book: RecordId.getBook(marker.id, undefined),
        chapter: marker.place.chapter,
      }),
  );

  return {
    status: EvidenceStatus.Decided,
    undeclared: [
      ...listHomes(shown),
    ]
      .filter((chapter) => !held.has(chapter))
      .sort(compareCodePoints)
      .map((chapter) => ({
        chapter,
        evidence: listChapterEvidence(shown, chapter),
      })),
    unevidenced: [
      ...named,
    ]
      .filter(
        (chapter) =>
          !(closed.has(chapter) || evidenced.has(chapter)) && checkHasOwnMarker(marking, chapter),
      )
      .sort(compareCodePoints),
    unmarked: reach.files
      .map(({ path }) => path)
      .filter(
        (path) =>
          !marking.applying.some(
            ({ id }) =>
              marking.join.decideMarker({
                marker: id,
                path,
              }).isMarked,
          ),
      )
      .sort(compareCodePoints),
  };
};

export type { ChapterEvidence, Evidence, MarkerEvidence };
export { checkEvidence, EvidenceStatus, readEvidenceRun };
