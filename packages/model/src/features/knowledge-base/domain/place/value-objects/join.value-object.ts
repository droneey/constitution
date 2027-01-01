import { GlobItem } from '../../document/value-objects';
import { compareCodePoints } from '../../shared/utils';
import type { ChapterId } from '../../shelf/value-objects';
import { checkIsLedTail } from './glob.value-object';
import type { Decision, GlobList } from './glob-list.value-object';
import { decideGlobList, readGlobList, unmarked } from './glob-list.value-object';
import type { PlaceItem } from './place-items.value-object';
import type { SplitItem, SplitList } from './split.value-object';

interface GlobMarker {
  readonly chapter: ChapterId;
  readonly concept: string | undefined;
  readonly globs: readonly string[];
  readonly place: string;
  readonly with: readonly string[];
}

interface JoinSource {
  readonly kindsOf: (concept: string) => ReadonlySet<string>;
  readonly markers: ReadonlyMap<string, GlobMarker>;
  readonly scope: ReadonlySet<string> | undefined;
}

interface JoinState {
  readonly lists: Map<string, GlobList>;
  readonly members: Map<string, readonly string[]>;
  readonly source: JoinSource;
}

const extend = (stack: ReadonlySet<string>, concept: string): ReadonlySet<string> =>
  new Set([
    ...stack,
    concept,
  ]);

const listMembers = (state: JoinState, concept: string): readonly string[] =>
  state.members.getOrInsertComputed(concept, () => {
    const { scope } = state.source;

    return [
      ...state.source.markers,
    ]
      .filter(
        ([, marker]) =>
          (scope === undefined ||
            (scope.has(marker.place) && marker.with.every((chapter) => scope.has(chapter)))) &&
          // Stryker disable next-line ConditionalExpression: a marker of no concept is a kind of none; it narrows the type
          marker.concept !== undefined &&
          state.source.kindsOf(marker.concept).has(concept),
      )
      .map(([id]) => id)
      .sort(compareCodePoints);
  });

const listGlobs = (state: JoinState, marker: string): readonly string[] =>
  state.source.markers.get(marker)?.globs ?? [];

interface Asked {
  readonly concept: string;
  readonly path: string;
}

interface MarkerAsked {
  readonly marker: string;
  readonly path: string;
}

// Why: a marker's globs are read once for every path they decide, so its list is kept.
// A join holds glob markers alone, so a marker of another form, asked of every path,
// marks none at once.
const decideMarker = (
  state: JoinState,
  asked: MarkerAsked,
  stack: ReadonlySet<string> = new Set(),
): Decision => {
  const globs = state.source.markers.get(asked.marker)?.globs;

  return globs === undefined
    ? unmarked
    : decideGlobList(
        state.lists.getOrInsertComputed(asked.marker, () => readGlobList(globs)),
        asked.path,
        (concept, at) =>
          decide(
            state,
            {
              concept,
              path: at,
            },
            stack,
          ),
      );
};

const decide = (
  state: JoinState,
  asked: Asked,
  stack: ReadonlySet<string> = new Set(),
): Decision => {
  const { concept, path } = asked;

  if (stack.has(concept)) {
    return unmarked;
  }

  const inner = extend(stack, concept);
  const marking = listMembers(state, concept)
    .map((marker) =>
      decideMarker(
        state,
        {
          marker,
          path,
        },
        inner,
      ),
    )
    .filter((decision) => decision.isMarked);

  return marking.length === 0
    ? unmarked
    : {
        chain: new Set(
          marking.flatMap((decision) => [
            ...decision.chain,
          ]),
        ),
        isMarked: true,
      };
};

const walk = (
  state: JoinState,
  concept: string,
  stack: ReadonlySet<string> = new Set(),
): readonly GlobItem[] => {
  const closed = extend(stack, concept);

  return listMembers(state, concept)
    .flatMap((marker) => listGlobs(state, marker).map(GlobItem.read))
    .filter((walked) => !('concept' in walked && closed.has(walked.concept)));
};

const checkHasInstance = (
  state: JoinState,
  concept: string,
  stack: ReadonlySet<string> = new Set(),
): boolean =>
  walk(state, concept, stack).some(
    (walked) =>
      !walked.isNegated &&
      ('concept' in walked
        ? checkHasInstance(state, walked.concept, extend(stack, concept))
        : walked.isFolder),
  );

const listInstanceGlobs = (
  state: JoinState,
  concept: string,
  stack: ReadonlySet<string> = new Set(),
): ReadonlySet<string> =>
  new Set(
    walk(state, concept, stack)
      .filter((walked) => !walked.isNegated)
      .flatMap((walked) => {
        if ('concept' in walked) {
          return [
            ...listInstanceGlobs(state, walked.concept, extend(stack, concept)),
          ];
        }

        return walked.isFolder
          ? [
              GlobItem.removeFolderEnd(walked.glob),
            ]
          : [];
      }),
  );

const checkIsRanked = (state: JoinState, concept: string): boolean => {
  const globs = [
    ...listInstanceGlobs(state, concept),
  ];
  const tails = globs.filter(checkIsLedTail);
  const depths = tails.map((tail) => tail.split('/').length);

  return (
    globs.length <= 1 ||
    (tails.length === globs.length && Math.max(...depths) - Math.min(...depths) <= 1)
  );
};

const checkIsEmpty = (
  state: JoinState,
  concept: string,
  stack: ReadonlySet<string> = new Set(),
): boolean =>
  walk(state, concept, stack).every(
    (walked) =>
      walked.isNegated ||
      ('concept' in walked && checkIsEmpty(state, walked.concept, extend(stack, concept))),
  );

const checkIsMixed = (
  state: JoinState,
  concept: string,
  stack: ReadonlySet<string> = new Set(),
): boolean =>
  walk(state, concept, stack).some((walked) => {
    if (walked.isNegated) {
      return false;
    }

    if (!('concept' in walked)) {
      return !walked.isFolder;
    }

    const inner = extend(stack, concept);

    return (
      !checkIsEmpty(state, walked.concept, inner) &&
      (!checkHasInstance(state, walked.concept, inner) ||
        checkIsMixed(state, walked.concept, inner))
    );
  });

interface Expansion {
  readonly globs: readonly string[];
  readonly hasNegation: boolean;
  readonly isBroken: boolean;
  readonly isExact: boolean;
}

// Why: the one marker that holds a `!` is written first,
// so the joined list marks exactly the union while at most one marker holds a `!`.
const listSpliced = (expansions: readonly Expansion[]): readonly string[] =>
  [
    ...expansions.filter((each) => each.hasNegation),
    ...expansions.filter((each) => !each.hasNegation),
  ].flatMap((each) => each.globs);

const expand = (
  state: JoinState,
  marker: string,
  stack: ReadonlySet<string> = new Set(),
): Expansion => {
  const items = listGlobs(state, marker).map((glob, index) =>
    expandItem(state, {
      glob,
      index,
      stack,
    }),
  );

  return {
    globs: items.flatMap((each) => each.globs),
    hasNegation: items.some((each) => each.hasNegation),
    isBroken: items.some((each) => each.isBroken),
    isExact: items.every((each) => each.isExact),
  };
};

const expandItem = (
  state: JoinState,
  written: {
    readonly glob: string;
    readonly index: number;
    readonly stack: ReadonlySet<string>;
  },
): Expansion => {
  const globItem = GlobItem.read(written.glob);

  if (!('concept' in globItem)) {
    return {
      globs: [
        GlobItem.writeWhole(written.glob),
      ],
      hasNegation: globItem.isNegated,
      isBroken: false,
      isExact: true,
    };
  }

  const { concept, isNegated } = globItem;

  if (written.stack.has(concept)) {
    return {
      globs: [],
      hasNegation: false,
      isBroken: true,
      isExact: false,
    };
  }

  const inner = listMembers(state, concept).map((member) =>
    expand(state, member, extend(written.stack, concept)),
  );
  const bearing = inner.filter((each) => each.hasNegation).length;

  return {
    globs: listSpliced(inner).map((glob) => (isNegated ? `!${glob}` : glob)),
    hasNegation: bearing > 0 || (isNegated && inner.length > 0),
    isBroken: inner.some((each) => each.isBroken) || (bearing > 0 && isNegated),
    isExact:
      inner.every((each) => each.isExact) &&
      (bearing === 0 || !(isNegated || bearing > 1 || written.index > 0)),
  };
};

interface Splice {
  readonly globs: readonly string[];
  readonly isBroken: boolean;
  readonly isExact: boolean;
  readonly negations: number;
}

const splice = (state: JoinState, concept: string): Splice => {
  const expanded = listMembers(state, concept).map((member) => expand(state, member));

  return {
    globs: listSpliced(expanded),
    isBroken: expanded.some((each) => each.isBroken),
    isExact: expanded.every((each) => each.isExact),
    negations: expanded.filter((each) => each.hasNegation).length,
  };
};

// Why: a split reads each list of a place alone, in its order,
// so it is the tree of the place's lists; a cycle gives no list, as it marks nothing.
const listLists = (
  state: JoinState,
  concept: string,
  stack: ReadonlySet<string> = new Set(),
): readonly SplitList[] => {
  if (stack.has(concept)) {
    return [];
  }

  const inner = extend(stack, concept);

  return listMembers(state, concept).map((marker) =>
    listGlobs(state, marker).map((glob): SplitItem => {
      const globItem = GlobItem.read(glob);

      return 'concept' in globItem
        ? {
            isNegated: globItem.isNegated,
            lists: listLists(state, globItem.concept, inner),
          }
        : {
            glob: GlobItem.writeWhole(globItem.glob),
            isNegated: globItem.isNegated,
          };
    }),
  );
};

const findCapturing = (state: JoinState, items: readonly PlaceItem[]): number | undefined => {
  const index = items.findIndex((placeItem) => checkHasInstance(state, placeItem[0]));

  return index === -1 ? undefined : index;
};

interface Join {
  readonly checkHasInstance: (concept: string) => boolean;
  readonly checkIsEmpty: (concept: string) => boolean;
  readonly checkIsMixed: (concept: string) => boolean;
  readonly checkIsRanked: (concept: string) => boolean;
  readonly decide: (asked: Asked) => Decision;
  readonly decideMarker: (asked: MarkerAsked) => Decision;
  readonly findCapturing: (items: readonly PlaceItem[]) => number | undefined;
  readonly listGlobs: (marker: string) => readonly string[];
  readonly listLists: (concept: string) => readonly SplitList[];
  readonly listMembers: (concept: string) => readonly string[];
  readonly splice: (concept: string) => Splice;
}

const createJoin = (source: JoinSource): Join => {
  const state: JoinState = {
    lists: new Map(),
    members: new Map(),
    source,
  };

  return {
    findCapturing: (items) => findCapturing(state, items),
    checkHasInstance: (concept) => checkHasInstance(state, concept),
    checkIsEmpty: (concept) => checkIsEmpty(state, concept),
    checkIsMixed: (concept) => checkIsMixed(state, concept),
    checkIsRanked: (concept) => checkIsRanked(state, concept),
    decide: (asked) => decide(state, asked),
    decideMarker: (asked) => decideMarker(state, asked),
    listGlobs: (marker) => listGlobs(state, marker),
    listLists: (concept) => listLists(state, concept),
    listMembers: (concept) => listMembers(state, concept),
    splice: (concept) => splice(state, concept),
  };
};

// Why: a book names its own records unqualified,
// and a unit's join holds every declared book's records qualified,
// so a book reads the unit's join through its own names.
const createJoinView = (join: Join, qualify: (concept: string) => string): Join => ({
  ...join,
  findCapturing: (items) =>
    join.findCapturing(
      items.map(
        ([whole]): PlaceItem => [
          qualify(whole),
        ],
      ),
    ),
  checkHasInstance: (concept) => join.checkHasInstance(qualify(concept)),
  checkIsEmpty: (concept) => join.checkIsEmpty(qualify(concept)),
  checkIsMixed: (concept) => join.checkIsMixed(qualify(concept)),
  checkIsRanked: (concept) => join.checkIsRanked(qualify(concept)),
  decide: ({ concept, path }) =>
    join.decide({
      concept: qualify(concept),
      path,
    }),
  listLists: (concept) => join.listLists(qualify(concept)),
  listMembers: (concept) => join.listMembers(qualify(concept)),
  splice: (concept) => join.splice(qualify(concept)),
});

export type { GlobMarker, Join };
export { createJoin, createJoinView };
