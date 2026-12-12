type SplitItem =
  | {
      readonly glob: string;
      readonly isNegated: boolean;
    }
  | {
      readonly isNegated: boolean;
      readonly lists: readonly SplitList[];
    };

type SplitList = readonly SplitItem[];

interface SplitGlob {
  readonly glob: string;
  readonly isNegated: boolean;
}

const listSplitGlobs = (lists: readonly SplitList[], isNegated = false): readonly SplitGlob[] =>
  lists.flatMap((list) =>
    list.flatMap((member) =>
      'glob' in member
        ? [
            {
              glob: member.glob,
              isNegated: isNegated || member.isNegated,
            },
          ]
        : listSplitGlobs(member.lists, isNegated || member.isNegated),
    ),
  );

const listOnce = (globs: readonly SplitGlob[], isNegated: boolean): readonly string[] => [
  ...new Set(globs.filter((each) => each.isNegated === isNegated).map((each) => each.glob)),
];

const readSplitParts = (
  lists: readonly SplitList[],
): {
  readonly exclude: readonly string[];
  readonly include: readonly string[];
} => {
  const globs = listSplitGlobs(lists);

  return {
    exclude: listOnce(globs, true),
    include: listOnce(globs, false),
  };
};

interface Guarded {
  readonly glob: string;
  readonly guards: ReadonlySet<string>;
}

interface Guarding {
  readonly guards: readonly Guarded[];
  readonly isOrdered: boolean;
}

const guard = (lists: readonly SplitList[], outer: ReadonlySet<string>): Guarding => {
  const walked = lists.map((list): Guarding => {
    const first = list.findIndex((member) => member.isNegated);
    const guards = new Set([
      ...outer,
      ...listSplitGlobs([
        list.filter((member) => member.isNegated),
      ]).map((each) => each.glob),
    ]);
    const inner = list
      .filter((member) => !member.isNegated)
      .map(
        (member): Guarding =>
          'glob' in member
            ? {
                guards: [
                  {
                    guards,
                    glob: member.glob,
                  },
                ],
                isOrdered: true,
              }
            : guard(member.lists, guards),
      );

    return {
      guards: inner.flatMap((each) => each.guards),
      isOrdered:
        (first === -1 || list.slice(first).every((member) => member.isNegated)) &&
        inner.every((each) => each.isOrdered),
    };
  });

  return {
    guards: walked.flatMap((each) => each.guards),
    isOrdered: walked.every((each) => each.isOrdered),
  };
};

const EXTENSION = /\.([^./*?[\]{}]+)$/;

// Why: two globs share no file when both end in a literal extension and the extensions differ,
// as a file has one.
// shortcut: a folder named like a file (`x.ts/`) counts as holding no path of another extension;
// read the globs whole once a place marks such folders.
const checkIsDisjoint = (one: string, other: string): boolean => {
  const first = EXTENSION.exec(one)?.[1];
  const second = EXTENSION.exec(other)?.[1];

  return first !== undefined && second !== undefined && first !== second;
};

const checkIsGuarded = (lists: readonly SplitList[]): boolean => {
  const { exclude } = readSplitParts(lists);
  const guarding = guard(lists, new Set());

  return (
    guarding.isOrdered &&
    guarding.guards.every(({ glob, guards }) =>
      exclude.every((each) => guards.has(each) || checkIsDisjoint(glob, each)),
    )
  );
};

export type { SplitItem, SplitList };
export { checkIsGuarded, readSplitParts };
