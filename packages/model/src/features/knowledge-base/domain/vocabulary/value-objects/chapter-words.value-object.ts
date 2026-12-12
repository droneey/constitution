import type { RuleRecord } from '../../rule/value-objects';
import { escapeRegex } from '../../shared/utils';
import { listBoldTerms, listCodeSpans, maskSpans, removeCode } from '../../statement/value-objects';
import { createWholePattern } from './word.value-object';
import { WordIndex } from './word-index.value-object';

interface ChapterWords {
  readonly english: ReadonlySet<string>;
  readonly patterns: ReadonlyMap<string, RegExp>;
}

const spellChapter = (chapter: string): string => chapter.replaceAll('-', ' ');

interface ChapterWordsSource {
  readonly index: WordIndex;
  readonly rules: readonly RuleRecord[];
}

const createChapterWords = (
  chapters: readonly string[],
  question: ChapterWordsSource,
): ChapterWords => {
  const prose = question.rules
    .map((rule) => removeCode(`${rule.statement}\n${rule.why}`))
    .join('\n');

  return {
    english: new Set(
      chapters.filter((chapter) =>
        new RegExp(String.raw`(?<![\w-])${escapeRegex(spellChapter(chapter))}(?![\w-])`).test(
          prose,
        ),
      ),
    ),
    patterns: new Map(
      chapters
        .filter(
          (chapter) =>
            WordIndex.resolveWord(question.index, spellChapter(chapter), () => true).size === 0,
        )
        .map((chapter) => [
          chapter,
          createWholePattern(spellChapter(chapter)),
        ]),
    ),
  };
};

const listMentionedChapters = (words: ChapterWords, text: string): readonly string[] => {
  const prose = removeCode(text);
  const lowered = text.toLowerCase();

  return [
    ...words.patterns,
  ]
    .filter(
      ([chapter, pattern]) => lowered.includes(chapter.replace(/-.*/, '')) && pattern.test(prose),
    )
    .map(([chapter]) => chapter);
};

const OPENERS = '.!?:\n#*-|>';

// Why: an empty text before opens a sentence too, as every text includes the empty one.
const checkOpensSentence = (before: string): boolean =>
  OPENERS.includes(before.trimEnd().at(-1) ?? '');

// Why: a chapter's id written as a word of English ("the rest") is no name,
// so only a code span or a capital letter names it.
interface ChapterNaming {
  readonly chapter: string;
  readonly text: string;
}

const checkNamesChapter = (words: ChapterWords, { chapter, text }: ChapterNaming): boolean => {
  const spelled = spellChapter(chapter);

  if (
    listCodeSpans(text)
      .values()
      .some((span) => span.toLowerCase() === spelled)
  ) {
    return true;
  }

  const code = removeCode(text);
  const prose = maskSpans(code, listBoldTerms(code));

  return prose
    .matchAll(new RegExp(String.raw`(?<![\w-])${escapeRegex(spelled)}(?![\w-])`, 'gi'))
    .some((match) => {
      if (match[0] === match[0].toLowerCase()) {
        return false;
      }

      const before = prose.slice(0, match.index);
      const previous = /[A-Za-z][\w.-]*[ \t]+$/.exec(before);
      const isNextCapital = /^[ \t]+[A-Z]/.test(prose.slice(match.index + match[0].length));
      const previousOpens = previous !== null && checkOpensSentence(prose.slice(0, previous.index));

      return !(
        isNextCapital ||
        (previous !== null && /^[A-Z]/.test(previous[0]) && !previousOpens) ||
        (checkOpensSentence(before) && words.english.has(chapter))
      );
    });
};

const ChapterWords = {
  checkNamesChapter,
  create: createChapterWords,
  listMentionedChapters,
};

export { ChapterWords };
