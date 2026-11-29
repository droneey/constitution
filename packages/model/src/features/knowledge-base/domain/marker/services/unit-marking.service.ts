import type { ReadBook } from '../../book/value-objects';
import type { Contents } from '../../contents/value-objects';
import { BookValues } from '../../contents/value-objects';
import { readDeclaredBooks } from '../../declaration/services';
import type { DeclarationRecord } from '../../declaration/value-objects';
import { Declaration } from '../../declaration/value-objects';
import { MarkerForm } from '../../document/value-objects';
import type { Join } from '../../place/value-objects';
import { decideGlobList } from '../../place/value-objects';
import { PRESETS_FOLDER } from '../../preset/value-objects';
import { Placed } from '../../record/value-objects';
import { checkMarkerApplies, getHeldChapters } from '../../scope/services';
import type { ChapterId } from '../../shelf/value-objects';
import type { TreeRun } from '../value-objects';
import { FixtureOutcome, MarkerRecord, RegexMarker, TreeQuery } from '../value-objects';
import { listTreeQueries, renderContent } from './fixture-laws.service';

/** A file of a unit, by its `/`-separated path from the unit's folder, and its text, none where it was not read. */
interface ProjectFile {
  readonly path: string;
  readonly text: string | undefined;
}

/**
 * How a unit marks: its declared books joined, the chapters it holds, every marker the books hold, those that apply in
 * the unit, the unit's place of each concept, which its applying glob markers give, and the `data` list that leaves
 * paths out.
 */
interface UnitMarking {
  readonly applying: readonly MarkerRecord[];
  readonly contents: Contents;
  readonly data: readonly string[];
  readonly declaration: Declaration;
  readonly held: ReadonlySet<ChapterId>;
  readonly join: Join;
  readonly markers: readonly MarkerRecord[];
}

const readUnitMarking = (record: DeclarationRecord, library: readonly ReadBook[]): UnitMarking => {
  const { contents, read } = readDeclaredBooks(record, library);
  const declaration = Declaration.create(record);
  const held = getHeldChapters(contents.shelf, declaration);
  const applying = read.markers.filter((marker) =>
    checkMarkerApplies(contents.shelf, declaration, Placed.create(undefined, marker)),
  );

  return {
    applying,
    contents,
    data: record.data,
    declaration,
    held,
    join: BookValues.createJoin(
      contents,
      BookValues.listGlobMarkers(contents, applying, {
        held,
        presetsFolder: PRESETS_FOLDER,
      }),
    ),
    markers: read.markers,
  };
};

const checkIsData = (marking: UnitMarking, path: string): boolean =>
  decideGlobList(marking.data, path).isMarked;

/** A content marker to run on the text of a file its host's place holds. */
interface ContentCase {
  readonly marker: MarkerRecord;
  readonly path: string;
  readonly text: string;
}

interface ContentReach {
  readonly files: readonly ProjectFile[];
  readonly join: Join;
  readonly markers: readonly MarkerRecord[];
}

// Why: a file is read by every content marker whose host's place holds it, so each host is decided once a file.
const createReadsCheck = (
  reach: ContentReach,
  path: string,
): ((marker: MarkerRecord) => boolean) => {
  const hosts = new Map<string, boolean>();

  return (marker) => {
    if (!MarkerRecord.checkIsContent(marker)) {
      return false;
    }

    if (marker.host === undefined) {
      return true;
    }

    const known = hosts.get(marker.host) ?? reach.join.decide(marker.host, path).isMarked;

    // Stryker disable next-line CallExpression: a cache; the join decides the host the same again
    hosts.set(marker.host, known);

    return known;
  };
};

const listContentCases = (reach: ContentReach): readonly ContentCase[] =>
  reach.files.flatMap(({ path, text }) =>
    text === undefined
      ? []
      : reach.markers.filter(createReadsCheck(reach, path)).map((marker) => ({
          marker,
          path,
          text,
        })),
  );

const listTextsNeeded = (reach: ContentReach): readonly string[] =>
  reach.files
    .filter(
      ({ path, text }) => text === undefined && reach.markers.some(createReadsCheck(reach, path)),
    )
    .map(({ path }) => path);

/** What a reach's content markers run on: its cases, and the tree-sitter queries they ask, each over its cases' texts. */
interface ContentRun {
  readonly cases: readonly ContentCase[];
  readonly queries: readonly TreeQuery[];
  readonly reach: ContentReach;
}

const readContentRun = (values: BookValues, reach: ContentReach): ContentRun => {
  const cases = listContentCases(reach);

  return {
    cases,
    queries: listTreeQueries(values, [
      ...new Set(cases.map(({ marker }) => marker)),
    ]).map((query) =>
      TreeQuery.withTexts(
        query,
        cases.filter(({ marker }) => marker.id === query.marker).map(({ text }) => text),
      ),
    ),
    reach,
  };
};

// Why: a marker's texts were asked in the order of its cases, so a case's outcome lies at its index among them.
const listMarkedCases = (
  values: BookValues,
  cases: readonly ContentCase[],
  trees: ReadonlyMap<string, TreeRun>,
): readonly ContentCase[] => {
  const indexes = new Map<string, number>();
  const regexes = new Map<string, string | undefined>();

  return cases.filter((each) => {
    const { id, pattern } = each.marker;
    const index = indexes.get(id) ?? 0;

    indexes.set(id, index + 1);

    if (pattern?.form === MarkerForm.Regex) {
      const regex = regexes.has(id)
        ? regexes.get(id)
        : renderContent(values, each.marker, pattern.regex);

      // Stryker disable next-line CallExpression: a cache; the regex renders the same again
      regexes.set(id, regex);

      return regex !== undefined && RegexMarker.marks(regex, each.text) === true;
    }

    return trees.get(id)?.positives[index] === FixtureOutcome.Marked;
  });
};

const UnitMarking = {
  checkIsData,
  listMarkedCases,
  listTextsNeeded,
  read: readUnitMarking,
  readContentRun,
};

export type { ContentRun, ProjectFile };
export { UnitMarking };
