import { GlobItem } from '../../document/value-objects';
import { createGlobRegex } from './glob.value-object';

interface Decision {
  readonly chain: ReadonlySet<string>;
  readonly isMarked: boolean;
}

type ResolveReference = (concept: string, path: string) => Decision;

type ListItem =
  | {
      readonly concept: string;
      readonly isNegated: boolean;
    }
  | {
      readonly isFolder: boolean;
      readonly isNegated: boolean;
      readonly regex: RegExp;
    };

const unmarked: Decision = {
  chain: new Set(),
  isMarked: false,
};

const readItem = (text: string): ListItem => {
  const globItem = GlobItem.read(text);

  return 'concept' in globItem
    ? globItem
    : {
        isFolder: globItem.isFolder,
        isNegated: globItem.isNegated,
        regex: createGlobRegex(globItem.glob),
      };
};

// Why: a list is read once for every path it decides, so its items are read once while the list lives.
const readLists = new WeakMap<readonly string[], readonly ListItem[]>();

const readList = (globs: readonly string[]): readonly ListItem[] => {
  const items = readLists.get(globs) ?? globs.map(readItem);

  // Stryker disable next-line CallExpression: a list left out of the cache is only read again, to the same items
  readLists.set(globs, items);

  return items;
};

// Why: each prefix of a path, the path itself last, as `a`, `a/b`, `a/b/c.ts`.
const listPrefixes = (path: string): readonly string[] => {
  const parts = path.replace(/\/+$/, '').split('/');

  return parts.map((_, index) => parts.slice(0, index + 1).join('/'));
};

const checkHolds = (
  globItem: {
    readonly isFolder: boolean;
    readonly regex: RegExp;
  },
  prefixes: readonly string[],
): boolean =>
  (globItem.isFolder ? prefixes.slice(0, -1) : prefixes).some((prefix) =>
    globItem.regex.test(prefix),
  );

// Why: the last glob that holds a path decides it, as `.gitignore` reads its lines.
const decideGlobList = (
  globs: readonly string[],
  path: string,
  resolve: ResolveReference = () => unmarked,
): Decision => {
  const prefixes = listPrefixes(path);
  const holding = readList(globs).filter((globItem) =>
    'concept' in globItem
      ? resolve(globItem.concept, path).isMarked
      : checkHolds(globItem, prefixes),
  );
  const deciding = holding.at(-1);

  if (deciding === undefined || deciding.isNegated) {
    return unmarked;
  }

  if ('concept' in deciding) {
    return {
      chain: resolve(deciding.concept, path).chain,
      isMarked: true,
    };
  }

  return {
    chain: new Set(
      deciding.isFolder
        ? prefixes
            .slice(0, -1)
            .filter((prefix) => deciding.regex.test(prefix))
            .map((prefix) => `${prefix}/`)
        : [],
    ),
    isMarked: true,
  };
};

export type { Decision };
export { decideGlobList, unmarked };
