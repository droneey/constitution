import { YamlValue } from '../../../document/value-objects';
import { readYaml } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import type { SplitItem, SplitList } from '../split.value-object';
import { checkIsGuarded, readSplitParts } from '../split.value-object';

const readSplitItem = (node: YamlValue): SplitItem => {
  if (typeof node === 'string') {
    return {
      glob: node.replace(/^!/, ''),
      isNegated: node.startsWith('!'),
    };
  }

  return {
    isNegated: YamlValue.readAsTagged(node) !== undefined,
    lists: readLists(YamlValue.untag(node)),
  };
};

const readLists = (node: YamlValue): readonly SplitList[] =>
  YamlValue.listItems(node).map((list) => YamlValue.listItems(list).map(readSplitItem));

// Why: a glob is its text, with its `!`, and a reference the lists it reads, `!not` negating them.
const readSplitLists = (text: string): readonly SplitList[] => readLists(readYaml(text));

// Why: a glob is read as the set of paths it holds, over a few paths,
// so a tool's include and exclude lists and the place's last-match lists are decided
// by brute force. A glob that ends in an extension holds only the paths of that extension.
const PATHS = 5;
const GLOBS = 4;
const TREES = 200_000;
const PATH_EXTENSIONS = [
  'a',
  'b',
  'a',
  'b',
  'c',
] as const;
const GLOB_EXTENSIONS = [
  '',
  'a',
  'b',
] as const;

const createRandom = (seed: number): ((below: number) => number) => {
  let state = seed;

  return (below) => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;

    return (state >>> 0) % below;
  };
};

const random = createRandom(7);

const listPaths = (): readonly number[] =>
  Array.from(
    {
      length: PATHS,
    },
    (_, path) => path,
  );

const drawGlob = (names: readonly string[], isNegated: boolean): SplitItem => ({
  glob: names[random(GLOBS)] ?? '',
  isNegated,
});

// Why: a negated reference reads a place that holds no `!`,
// as every other is join-unwritable before the split.
const drawLists = (names: readonly string[], depth: number): readonly SplitList[] =>
  Array.from(
    {
      length: 1 + random(2),
    },
    () =>
      Array.from(
        {
          length: 1 + random(3),
        },
        (): SplitItem => {
          const isNegated = random(3) === 0;

          if (depth === 0 || random(3) !== 0) {
            return drawGlob(names, isNegated);
          }

          return {
            isNegated,
            lists: isNegated
              ? drawLists(names, depth - 1).map((list) => list.map(() => drawGlob(names, false)))
              : drawLists(names, depth - 1),
          };
        },
      ),
  );

const checkHolds = (sets: ReadonlyMap<string, number>, glob: string, path: number): boolean =>
  (((sets.get(glob) ?? 0) >> path) & 1) === 1;

const decide = (sets: ReadonlyMap<string, number>, list: SplitList, path: number): boolean => {
  let isMarked = false;

  for (const member of list) {
    const isHeld =
      'glob' in member
        ? checkHolds(sets, member.glob, path)
        : member.lists.some((inner) => decide(sets, inner, path));

    if (isHeld) {
      isMarked = !member.isNegated;
    }
  }

  return isMarked;
};

interface SplitCount {
  readonly broken: number;
  readonly guardedWithExclude: number;
}

const buildMask = (extension: string): number =>
  PATH_EXTENSIONS.reduce(
    (mask, each, path) => (extension === '' || each === extension ? mask | (1 << path) : mask),
    0,
  );

const drawSets = (): ReadonlyMap<string, number> =>
  new Map(
    Array.from(
      {
        length: GLOBS,
      },
      (_, glob) => {
        const extension = GLOB_EXTENSIONS[random(GLOB_EXTENSIONS.length)] ?? '';

        return [
          extension === '' ? `g${glob}` : `g${glob}.${extension}`,
          random(2 ** PATHS) & buildMask(extension),
        ];
      },
    ),
  );

const judgeTree = (): SplitCount => {
  const sets = drawSets();
  const lists = drawLists(
    [
      ...sets.keys(),
    ],
    2,
  );
  const { exclude, include } = readSplitParts(lists);
  const place = listPaths().filter((path) => lists.some((list) => decide(sets, list, path)));
  const split = listPaths().filter(
    (path) =>
      include.some((glob) => checkHolds(sets, glob, path)) &&
      !exclude.some((glob) => checkHolds(sets, glob, path)),
  );
  const isGuarded = checkIsGuarded(lists);
  const isBroken =
    !split.every((path) => place.includes(path)) || (isGuarded && split.length !== place.length);

  return {
    broken: isBroken ? 1 : 0,
    guardedWithExclude: isGuarded && exclude.length > 0 ? 1 : 0,
  };
};

const countSplits = (): SplitCount =>
  Array.from(
    {
      length: TREES,
    },
    judgeTree,
  ).reduce((total, each) => ({
    broken: total.broken + each.broken,
    guardedWithExclude: total.guardedWithExclude + each.guardedWithExclude,
  }));

export { countSplits, readSplitLists };
