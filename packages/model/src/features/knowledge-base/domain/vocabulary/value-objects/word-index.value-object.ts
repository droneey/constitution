import { compareCodePoints } from '../../shared/utils';
import { maskSpans } from '../../statement/value-objects';
import { createWordPattern, listSingularForms, normalizeWord } from './word.value-object';

enum WordKind {
  Admitted = 'admitted',
  Preferred = 'preferred',
}

interface WordEntry {
  readonly concepts: ReadonlySet<string>;
  readonly kind: WordKind;
  readonly word: string;
}

interface FoundWord {
  readonly concepts: ReadonlySet<string>;
  readonly end: number;
  readonly kind: WordKind;
  readonly start: number;
  readonly word: string;
}

interface WordIndex {
  readonly byWord: ReadonlyMap<string, readonly WordEntry[]>;
  readonly entries: readonly (WordEntry & {
    readonly opening: string;
    readonly pattern: RegExp;
  })[];
}

type SeesConcept = (concept: string) => boolean;

const VERB_NEXT = /^\s+(?:an?|the|each|every|its|their|no|one|any|all|what|which|how)\b/i;

// Why: a word's pattern runs only on a text that holds its first letters, which keeps reading a book fast.
const OPENING_UTF16_UNITS = 4;

// Why: a longer word is tried first, its length counted in characters as its order is, never in UTF-16 units.
const countCodePoints = (word: string): number =>
  [
    ...word,
  ].length;

const kindOrder = [
  WordKind.Preferred,
  WordKind.Admitted,
];

interface IndexedConcept {
  readonly admitted: readonly string[];
  readonly id: string;
  readonly preferred: string | undefined;
}

const createWordIndex = (concepts: readonly IndexedConcept[]): WordIndex => {
  const merged = new Map<
    string,
    {
      readonly concepts: Set<string>;
      readonly kind: WordKind;
      readonly word: string;
    }
  >();

  for (const concept of concepts) {
    const preferred =
      concept.preferred === undefined
        ? []
        : [
            concept.preferred,
          ];

    for (const [kind, words] of [
      [
        WordKind.Preferred,
        preferred,
      ],
      [
        WordKind.Admitted,
        concept.admitted,
      ],
    ] as const) {
      for (const word of words) {
        const normal = normalizeWord(word);
        const key = `${kind}\u0000${normal}`;
        const entry = merged.get(key) ?? {
          concepts: new Set<string>(),
          kind,
          word: normal,
        };

        entry.concepts.add(concept.id);

        merged.set(key, entry);
      }
    }
  }

  const entries: readonly WordEntry[] = [
    ...merged.values(),
  ].sort(
    (a, b) =>
      countCodePoints(b.word) - countCodePoints(a.word) ||
      compareCodePoints(a.word, b.word) ||
      kindOrder.indexOf(a.kind) - kindOrder.indexOf(b.kind),
  );
  const byWord = new Map<string, WordEntry[]>();

  for (const entry of entries) {
    byWord.set(entry.word, [
      ...(byWord.get(entry.word) ?? []),
      entry,
    ]);
  }

  return {
    byWord,
    entries: entries.map((entry) => ({
      ...entry,
      opening: entry.word.replace(/ .*/, '').slice(0, OPENING_UTF16_UNITS),
      pattern: createWordPattern(entry.word),
    })),
  };
};

const filterSeen = (concepts: ReadonlySet<string>, sees: SeesConcept): ReadonlySet<string> =>
  new Set(
    [
      ...concepts,
    ].filter(sees),
  );

const resolveWord = (index: WordIndex, text: string, sees: SeesConcept): ReadonlySet<string> => {
  for (const form of listSingularForms(text)) {
    const found = new Set(
      (index.byWord.get(form) ?? []).flatMap((entry) => [
        ...filterSeen(entry.concepts, sees),
      ]),
    );

    if (found.size > 0) {
      return found;
    }
  }

  return new Set();
};

const listEntryMatches = (
  entry: WordIndex['entries'][number],
  text: string,
): readonly RegExpExecArray[] =>
  [
    ...text.matchAll(entry.pattern),
  ].filter(
    (match) =>
      !(
        entry.word.includes(' ') &&
        normalizeWord(match[0]).endsWith('s') &&
        !entry.word.endsWith('s') &&
        VERB_NEXT.test(text.slice(match.index + match[0].length))
      ),
  );

const findWords = (index: WordIndex, text: string, sees: SeesConcept): readonly FoundWord[] => {
  const lowered = text.toLowerCase();
  const found: FoundWord[] = [];
  let current = text;

  for (const entry of index.entries) {
    const concepts = lowered.includes(entry.opening)
      ? filterSeen(entry.concepts, sees)
      : new Set<string>();

    if (concepts.size > 0) {
      const hits = listEntryMatches(entry, current);

      for (const match of hits) {
        const end = match.index + match[0].length;

        found.push({
          concepts,
          end,
          kind: entry.kind,
          start: match.index,
          word: entry.word,
        });
        current = maskSpans(current, [
          {
            end,
            start: match.index,
          },
        ]);
      }
    }
  }

  return found.sort((a, b) => a.start - b.start);
};

const resolveBoldTerm = (
  index: WordIndex,
  words: string,
  sees: SeesConcept,
): Omit<FoundWord, 'end' | 'start'> | undefined => {
  for (const form of listSingularForms(words)) {
    const seen = (index.byWord.get(form) ?? [])
      .map((entry) => ({
        ...entry,
        concepts: filterSeen(entry.concepts, sees),
      }))
      .filter((entry) => entry.concepts.size > 0);
    const kind = kindOrder.find((each) => seen.some((entry) => entry.kind === each));

    if (kind !== undefined) {
      return {
        concepts: new Set(
          seen
            .filter((entry) => entry.kind === kind)
            .flatMap((entry) => [
              ...entry.concepts,
            ]),
        ),
        kind,
        word: form,
      };
    }
  }

  return findWords(index, words, sees).find(
    (word) => word.start === 0 && word.end === words.length,
  );
};

const WordIndex = {
  create: createWordIndex,
  findWords,
  resolveBoldTerm,
  resolveWord,
};

export type { SeesConcept };
export { WordIndex, WordKind };
