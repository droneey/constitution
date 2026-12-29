import type {
  ChapterId,
  ChapterRecord,
  PresetEntry,
  RuleRecord,
} from '@droneey/constitution-model';
import { Layer } from '@droneey/constitution-model';

import type { SiteBook } from './book.adapter';

interface ChapterIndex {
  readonly book: SiteBook;
  // Why: keyed by a parent a chapter may lack, so a lookup of none finds none.
  readonly chapters: ReadonlyMap<string | undefined, ChapterRecord>;
}

interface ToolGroup {
  readonly language: ChapterId | undefined;
  readonly tools: readonly string[];
}

const closeChapters = (
  index: ChapterIndex,
  chapters: readonly string[],
): ReadonlySet<string | undefined> => {
  const reached = new Set<string | undefined>(chapters);

  // Why: a set gives the walk what is added to it on the way, each once.
  for (const id of reached) {
    const record = index.chapters.get(id);

    if (record !== undefined) {
      for (const next of [
        record.parent,
        ...record.requires,
      ]) {
        reached.add(next);
      }
    }
  }

  return reached;
};

const listLanguages = (
  index: ChapterIndex,
  chapters: Iterable<string | undefined>,
): readonly ChapterId[] =>
  [
    ...chapters,
  ].flatMap((id) => {
    const chapter = index.chapters.get(id);

    return chapter?.layer === Layer.Languages && chapter.parent === undefined
      ? [
          chapter.id,
        ]
      : [];
  });

// Why: a language the entry itself names tells it best, then one its tool's chapter needs,
// then one its other chapters do; an entry of several languages is of no single one.
const findLanguage = (
  index: ChapterIndex,
  entry: PresetEntry,
  rule: RuleRecord,
): ChapterId | undefined => {
  const [languages = []] = [
    entry.with,
    closeChapters(index, [
      entry.place.chapter,
    ]),
    closeChapters(index, [
      ...entry.with,
      rule.place.chapter,
    ]),
  ]
    .map((chapters) => listLanguages(index, chapters))
    .filter((found) => found.length > 0);

  return languages.length === 1 ? languages[0] : undefined;
};

const groupToolsByLanguage = (index: ChapterIndex, rule: RuleRecord): readonly ToolGroup[] => {
  const toolsByLanguage = new Map<ChapterId | undefined, Set<string>>();

  for (const entry of index.book.read.presets.entries) {
    if (entry.rule === rule.id) {
      toolsByLanguage
        .getOrInsertComputed(findLanguage(index, entry, rule), () => new Set())
        .add(entry.tool);
    }
  }

  return [
    ...toolsByLanguage,
  ]
    .map(([language, tools]) => ({
      language,
      tools: [
        ...tools,
      ].toSorted(),
    }))
    .toSorted((left, right) => (left.language ?? '').localeCompare(right.language ?? '', 'en'));
};

export type { ChapterIndex };
export { groupToolsByLanguage };
