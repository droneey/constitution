import { GlobItem } from '../../document/value-objects';
import { compareCodePoints } from '../../shared/utils';
import type { Join, PlaceItem, RegexPlace, WrittenPlace } from '../value-objects';
import {
  ANY_FOLDERS,
  checkIsLedTail,
  GREEDY_LEAD,
  LAZY_LEAD,
  Lead,
  NEVER,
  TranslationStatus,
  writeGlobBody,
} from '../value-objects';

interface Alternative {
  readonly glob: string;
  readonly guards: readonly string[];
}

interface Writer {
  readonly join: Join;
  readonly written: Map<string, string>;
}

const createWriter = (join: Join): Writer => ({
  join,
  written: new Map(),
});

const getAlternativeKey = (alternative: Alternative): string =>
  JSON.stringify([
    alternative.guards,
    alternative.glob,
  ]);

const listDistinctAlternatives = (alternatives: readonly Alternative[]): readonly Alternative[] => [
  ...new Map(
    alternatives.map((alternative) => [
      getAlternativeKey(alternative),
      alternative,
    ]),
  ).values(),
];

const sortCodePoints = (words: Iterable<string>): string[] =>
  [
    ...new Set(words),
  ].sort(compareCodePoints);

const extend = (stack: ReadonlySet<string>, concept: string): ReadonlySet<string> =>
  new Set([
    ...stack,
    concept,
  ]);

const listCombinations = (words: readonly string[], count: number): (readonly string[])[] => {
  if (count === 0) {
    return [
      // Stryker disable next-line ArrayDeclaration: a combination is read only for the guards it holds, so a word that is no guard changes no set
      [],
    ];
  }

  return words.flatMap((word, index) =>
    listCombinations(words.slice(index + 1), count - 1).map((rest) => [
      word,
      ...rest,
    ]),
  );
};

// Why: the globs come distinct and in code-point order.
const writeLead = (globs: readonly string[], lead: Lead): string => {
  if (globs.length > 1 && globs.every(checkIsLedTail)) {
    const rank = (tail: string): number => (lead === Lead.Greedy ? -1 : 1) * tail.split('/').length;

    const tails = [
      ...new Set(globs.map((glob) => glob.slice(ANY_FOLDERS.length))),
    ].sort((a, b) => rank(a) - rank(b) || compareCodePoints(a, b));

    return `${lead === Lead.Greedy ? GREEDY_LEAD : LAZY_LEAD}(?:${tails.map((tail) => writeGlobBody(tail)).join('|')})/`;
  }

  const bodies = globs.map((glob) => writeGlobBody(glob, lead)).join('|');

  return globs.length === 1 ? `${bodies}/` : `(?:${bodies})/`;
};

const writeHold = (writer: Writer, written: string, stack: ReadonlySet<string>): string => {
  const globItem = GlobItem.read(written);

  if ('concept' in globItem) {
    return writeEvery(writer, globItem.concept, stack);
  }

  return globItem.isFolder
    ? `${writeGlobBody(GlobItem.removeFolderEnd(globItem.glob))}/.`
    : `${writeGlobBody(globItem.glob)}(?:/|$)`;
};

// Why: a concept a marker names is written again for every glob before it, so its text is kept by the concept and the
// concepts it is written under.
function writeEvery(
  writer: Writer,
  concept: string,
  stack: ReadonlySet<string> = new Set(),
): string {
  if (stack.has(concept)) {
    return NEVER;
  }

  const key = JSON.stringify([
    concept,
    ...sortCodePoints(stack),
  ]);
  const text = writer.written.get(key) ?? writeMembers(writer, concept, stack);

  // Stryker disable next-line CallExpression: a text left out of the cache is only written again, to the same text
  writer.written.set(key, text);

  return text;
}

function writeMembers(writer: Writer, concept: string, stack: ReadonlySet<string>): string {
  const { join } = writer;
  const inner = extend(stack, concept);
  const alternatives = join.listMembers(concept).flatMap((marker) => {
    const globs = join.listGlobs(marker);

    return globs.flatMap((glob, index) => {
      const later = globs
        .slice(index + 1)
        .filter(GlobItem.checkIsNegated)
        .map((after) => writeHold(writer, after, inner));
      const guard = later.length > 0 ? `(?!${later.join('|')})` : '';

      return GlobItem.checkIsNegated(glob)
        ? []
        : [
            `${guard}${writeHold(writer, glob, inner)}`,
          ];
    });
  });

  return alternatives.length > 0 ? `(?:${alternatives.join('|')})` : NEVER;
}

const listAlternatives = (
  writer: Writer,
  concept: string,
  stack: ReadonlySet<string> = new Set(),
): readonly Alternative[] => {
  if (stack.has(concept)) {
    return [];
  }

  const { join } = writer;
  const inner = extend(stack, concept);
  const found = join.listMembers(concept).flatMap((marker) => {
    const globs = join.listGlobs(marker);

    return globs.flatMap((glob, index): readonly Alternative[] => {
      const later = globs.slice(index + 1).map((after) => writeHold(writer, after, inner));
      const guards =
        later.length > 0
          ? [
              `(?!${later.join('|')})`,
            ]
          : [];
      const globItem = GlobItem.read(glob);

      if (globItem.isNegated) {
        return [];
      }

      if ('concept' in globItem) {
        return listAlternatives(writer, globItem.concept, inner).map((alternative) => ({
          glob: alternative.glob,
          guards: [
            ...guards,
            ...alternative.guards,
          ],
        }));
      }

      return globItem.isFolder
        ? [
            {
              glob: GlobItem.removeFolderEnd(globItem.glob),
              guards,
            },
          ]
        : [];
    });
  });

  return listDistinctAlternatives(found);
};

const listGuardedSets = (
  alternatives: readonly Alternative[],
  guards: readonly string[],
): readonly (readonly Alternative[])[] => {
  const sets = new Map<string, readonly Alternative[]>();

  for (const count of Array.from(
    {
      length: guards.length + 1,
    },
    (_, index) => guards.length - index,
  )) {
    for (const held of listCombinations(guards, count)) {
      const applies = alternatives.filter((alternative) =>
        alternative.guards.every((guard) => held.includes(guard)),
      );
      const key = JSON.stringify(applies);

      if (applies.length > 0 && !sets.has(key)) {
        sets.set(key, applies);
      }
    }
  }

  return [
    ...sets.values(),
  ];
};

const listGuards = (alternatives: readonly Alternative[]): readonly string[] => [
  ...new Set(alternatives.flatMap((alternative) => alternative.guards)),
];

const writeGroup = (alternatives: readonly Alternative[], lead: Lead): string => {
  const guards = listGuards(alternatives);

  if (guards.length === 0) {
    return writeLead(sortCodePoints(alternatives.map((alternative) => alternative.glob)), lead);
  }

  // Why: a stable sort, so sets that apply as widely keep the order they were found in.
  const branches = listGuardedSets(alternatives, guards)
    .toSorted((a, b) => b.length - a.length)
    .map((applies) => {
      const asserted = guards.filter((guard) =>
        applies.some((alternative) => alternative.guards.includes(guard)),
      );

      return `${asserted.join('')}${writeLead(sortCodePoints(applies.map((alternative) => alternative.glob)), lead)}`;
    });

  return `(?:${branches.join('|')})`;
};

const writeInstanceFolder = (alternatives: readonly Alternative[]): string =>
  `(?:${alternatives.map((alternative) => `${alternative.guards.join('')}${writeGlobBody(alternative.glob)}`).join('|')})/`;

const writePlaceItem = (
  writer: Writer,
  written: {
    readonly isCapturing: boolean;
    readonly placeItem: PlaceItem;
  },
): string => {
  const { isCapturing, placeItem } = written;

  if (placeItem.length === 2) {
    const alternatives = listAlternatives(writer, placeItem[0]);
    const folder = writeInstanceFolder(alternatives);
    const head = `(?=${writeEvery(writer, placeItem[1])})`;

    if (alternatives.length === 0) {
      return NEVER;
    }

    return isCapturing ? `${head}(?=(${folder})[^/]+$)(${folder})[^/]+$` : `${head}${folder}[^/]+$`;
  }

  const alternatives = isCapturing ? listAlternatives(writer, placeItem[0]) : [];

  if (alternatives.length === 0) {
    return writeEvery(writer, placeItem[0]);
  }

  const groups = `(?=(${writeGroup(alternatives, Lead.Lazy)})(?=.))(?=(${writeGroup(alternatives, Lead.Greedy)})(?=.))`;

  return `(?:${groups}|${writeEvery(writer, placeItem[0])})`;
};

const writePlace = (writer: Writer, place: RegexPlace): string => {
  const { join } = writer;

  if ('of' in place) {
    const alternatives = listAlternatives(writer, place.of);

    return alternatives.length === 0
      ? `^${NEVER}`
      : String.raw`^(?=${writeEvery(writer, place.of)})(?=(${writeGroup(alternatives, Lead.Greedy)})(?=.)(.*)$)$2\2$`;
  }

  const capturing = join.capture(place);
  const parts = place.map((placeItem, index) =>
    writePlaceItem(writer, {
      isCapturing: index === capturing,
      placeItem,
    }),
  );

  return `^${parts.length === 1 ? parts[0] : parts.map((part) => `(?=${part})`).join('')}`;
};

const translatePlace = (place: RegexPlace, join: Join): WrittenPlace => ({
  regex: writePlace(createWriter(join), place),
  status: TranslationStatus.Translated,
});

export { translatePlace };
