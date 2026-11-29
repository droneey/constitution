import { readGlobreFiles } from '../../../../../../../tests/proofs/globre.fixtures';
import { parameterMark } from '../../../document/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import type { GlobMarker, Join, PlaceItem } from '../../value-objects';
import { getFolder } from '../../value-objects';

type Values = ReadonlyMap<string, string | readonly string[]>;

/** Whether a place holds a path, and the outermost and nearest instances its capturing item gives there. */
interface PlaceDecision {
  readonly isMarked: boolean;
  readonly nearest: string | undefined;
  readonly outermost: string | undefined;
}

interface GlobFixture {
  readonly checks: readonly {
    readonly decision: PlaceDecision;
    readonly path: string;
    readonly place: unknown;
  }[];
  readonly genera: ReadonlyMap<string, readonly string[]>;
  readonly markers: ReadonlyMap<
    string,
    {
      readonly concept: string;
      readonly globs: readonly string[];
    }
  >;
  readonly paths: readonly string[];
  readonly places: readonly unknown[];
  readonly runs: readonly {
    readonly translations: readonly string[];
    readonly values: Values;
  }[];
  readonly same: readonly {
    readonly importer: string;
    readonly isSame: boolean;
    readonly place: unknown;
    readonly target: string;
  }[];
  readonly segments: readonly string[];
  readonly unranked: readonly unknown[];
}

const readRecord = (raw: unknown): Readonly<Record<string, unknown>> =>
  typeof raw === 'object' && raw !== null && !Array.isArray(raw)
    ? Object.fromEntries(Object.entries(raw))
    : {};

const readList = (raw: unknown): readonly unknown[] => (Array.isArray(raw) ? raw : []);

const readTexts = (raw: unknown): readonly string[] =>
  readList(raw).filter((member): member is string => typeof member === 'string');

const readText = (raw: unknown): string => (typeof raw === 'string' ? raw : '');

const readOptionalText = (raw: unknown): string | undefined =>
  typeof raw === 'string' ? raw : undefined;

const readValues = (raw: unknown): Values =>
  new Map(
    Object.entries(readRecord(raw)).map(([name, given]) => [
      name,
      Array.isArray(given) ? readTexts(given) : readText(given),
    ]),
  );

const readSuite = (): GlobFixture => {
  const files = readGlobreFiles();
  const spec = readRecord(files.spec);
  const golden = readRecord(files.golden);

  return {
    checks: readList(spec['checks']).map((row) => {
      const [place, path, isMarked, ends] = readList(row);
      const [outermost, nearest] = readList(ends);

      return {
        decision: {
          isMarked: isMarked === true,
          nearest: readOptionalText(nearest),
          outermost: readOptionalText(outermost),
        },
        path: readText(path),
        place,
      };
    }),
    genera: new Map(
      Object.entries(readRecord(spec['genus'])).map(([concept, genera]) => [
        concept,
        readTexts(genera),
      ]),
    ),
    markers: new Map(
      Object.entries(readRecord(spec['markers'])).map(([id, raw]) => {
        const marker = readRecord(raw);

        return [
          id,
          {
            concept: readText(marker['concept']),
            globs: readTexts(marker['glob']),
          },
        ];
      }),
    ),
    paths: readTexts(spec['paths']),
    places: readList(spec['places']),
    runs: readList(golden['runs']).map((raw) => {
      const run = readRecord(raw);

      return {
        translations: readTexts(run['translations']),
        values: readValues(run['values']),
      };
    }),
    same: readList(spec['same']).map((row) => {
      const [place, importer, target, isSame] = readList(row);

      return {
        importer: readText(importer),
        isSame: isSame === true,
        place,
        target: readText(target),
      };
    }),
    segments: readTexts(spec['segments']),
    unranked: readList(spec['unranked']),
  };
};

const renderGlobs = (globs: readonly string[], values: Values): readonly string[] =>
  globs.map((glob) =>
    glob.replaceAll(parameterMark, (written, id: string) => {
      const given = values.get(id);

      if (given === undefined) {
        return written;
      }

      return typeof given === 'string' ? given : `{${given.join(',')}}`;
    }),
  );

const createMarkers = (suite: GlobFixture, values: Values): ReadonlyMap<string, GlobMarker> =>
  new Map(
    [
      ...suite.markers,
    ].map(([id, marker]) => [
      id,
      {
        chapter: ChapterId.of('x'),
        concept: marker.concept,
        globs: renderGlobs(marker.globs, values),
        place: 'x',
        with: [],
      },
    ]),
  );

const createKinds = (suite: GlobFixture): ((concept: string) => ReadonlySet<string>) => {
  const listKinds = (concept: string): ReadonlySet<string> =>
    new Set([
      concept,
      ...(suite.genera.get(concept) ?? []).flatMap((genus) => [
        ...listKinds(genus),
      ]),
    ]);

  return listKinds;
};

const listPaths = (suite: GlobFixture): readonly string[] => {
  const pairs = suite.segments.flatMap((first) => [
    first,
    ...suite.segments.map((second) => `${first}/${second}`),
  ]);
  let seed = 5;

  const pick = (): number => {
    seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648;

    return seed;
  };

  const deeper = Array.from(
    {
      length: 1500,
    },
    () =>
      Array.from(
        {
          length: 3 + (pick() % 4),
        },
        () => suite.segments[pick() % suite.segments.length] ?? 'x',
      ).join('/'),
  );

  return [
    ...new Set([
      ...suite.paths,
      ...pairs,
      ...deeper,
    ]),
  ];
};

const movePaths = (
  paths: readonly string[],
  defaults: Values,
  values: Values,
): readonly string[] => {
  const renamed = [
    ...values,
  ].filter(([name, given]) => typeof given === 'string' && defaults.get(name) !== given);

  const move = (path: string, dotted: boolean): string =>
    path
      .split('/')
      .map((part) => {
        const found = renamed.find(([name]) => defaults.get(name) === part);

        if (found === undefined) {
          return part;
        }

        return dotted ? String(found[1]).replaceAll('.', 'X') : String(found[1]);
      })
      .join('/');

  const isDotted = renamed.some(([, given]) => String(given).includes('.'));

  return [
    ...new Set([
      ...paths.map((path) => move(path, false)),
      ...(isDotted ? paths.map((path) => move(path, true)) : []),
    ]),
  ];
};

const UNPLACED = {
  isMarked: false,
  nearest: undefined,
  outermost: undefined,
} as const;

const decideItem = (join: Join, placeItem: PlaceItem, path: string): PlaceDecision => {
  const [whole, part] = placeItem;

  if (part === undefined) {
    const decided = join.decide(whole, path);
    const ordered = [
      ...decided.chain,
    ].sort((a, b) => a.length - b.length);

    return {
      isMarked: decided.isMarked,
      nearest: ordered.at(-1),
      outermost: ordered[0],
    };
  }

  const folder = getFolder(path);

  return folder !== undefined &&
    join.decide(part, path).isMarked &&
    join.decide(whole, path).chain.has(folder)
    ? {
        isMarked: true,
        nearest: folder,
        outermost: folder,
      }
    : UNPLACED;
};

// Why: the oracle the translation is held to reads a place as MODEL does, through the join's own decisions.
const decidePlace = (join: Join, items: readonly PlaceItem[], path: string): PlaceDecision => {
  const decided = items.map((placeItem) => decideItem(join, placeItem, path));
  const isMarked = decided.every((each) => each.isMarked);
  const index = join.capture(items);

  return (
    (isMarked && index !== undefined ? decided[index] : undefined) ?? {
      ...UNPLACED,
      isMarked,
    }
  );
};

export type { Values };
export { createKinds, createMarkers, decidePlace, listPaths, movePaths, readSuite };
