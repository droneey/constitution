import type { ConceptRecord } from '../../concept/value-objects';
import type { FactTypeRecord } from '../../fact-type/value-objects';
import type { Finding } from '../../finding/value-objects';
import { createFinding, FindingCode, LawFamily } from '../../finding/value-objects';
import { Placed } from '../../record/value-objects';
import type { RuleRecord } from '../../rule/value-objects';
import { listReachedNodes } from '../../shared/utils';
import { ChapterId, Shelf } from '../../shelf/value-objects';
import type { BookWords } from '../../vocabulary/value-objects';
import { ChapterWords } from '../../vocabulary/value-objects';
import { createPlaceSight } from '../value-objects';

interface WithNeeds {
  readonly needs: ReadonlySet<string>;
  readonly record: {
    readonly id: string;
    readonly place: RuleRecord['place'];
    readonly with: readonly string[];
  };
}

// Why: a chapter gives itself and the chapters it requires or lies under, and core, which the shelf leaves out, only itself.
const checkGives = (
  words: BookWords,
  {
    chapter,
    given,
  }: {
    readonly chapter: string;
    readonly given: string;
  },
): boolean =>
  ChapterId.checkIsAmong(
    given,
    Shelf.closeChapters(
      words.shelf,
      ChapterId.readAll([
        chapter,
      ]),
    ),
  );

const listConceptChapters = (
  words: BookWords,
  concept: string | undefined,
): ReadonlySet<string> => {
  const concepts: ReadonlyMap<string | undefined, ConceptRecord> = words.concepts;

  const listRecords = (ids: readonly (string | undefined)[]): readonly ConceptRecord[] =>
    ids.map((id) => concepts.get(id)).filter((record) => record !== undefined);

  const startRecords = listRecords([
    concept,
  ]);

  return new Set(
    [
      ...startRecords,
      ...listReachedNodes(startRecords, (record) =>
        listRecords([
          record.kindOf,
          ...record.partOf,
        ]),
      ),
    ]
      .flatMap((record) => [
        record.place.chapter,
        ...record.with,
      ])
      .filter((chapter) => ChapterId.checkIsAmong(chapter, words.shelf.chapters)),
  );
};

const listConceptsChapters = (
  words: BookWords,
  concepts: Iterable<string | undefined>,
): readonly string[] =>
  [
    ...concepts,
  ].flatMap((concept) => [
    ...listConceptChapters(words, concept),
  ]);

const listWithNeedFindings = (
  words: BookWords,
  records: readonly WithNeeds[],
): {
  readonly findings: readonly Finding[];
  readonly notes: readonly Finding[];
} => {
  const read = records.flatMap(({ needs, record }) => {
    const sees = createPlaceSight(words.shelf, Placed.create(words.book, record));

    return record.with
      .filter(
        (chapter) =>
          ![
            ...needs,
          ].some((need) =>
            checkGives(words, {
              chapter: need,
              given: chapter,
            }),
          ),
      )
      .map((chapter) => ({
        chapter,
        isShown: [
          ...words.placed.values(),
        ].some(
          (placed) =>
            checkGives(words, {
              chapter: placed.home,
              given: chapter,
            }) && sees(placed),
        ),
        subject: record.id,
      }));
  });

  return {
    findings: read
      .filter((each) => each.isShown)
      .map((each) =>
        createFinding(LawFamily.With, FindingCode.WithNotNeeded, {
          detail: [
            each.chapter,
          ],
          subject: each.subject,
        }),
      ),
    notes: read
      .filter((each) => !each.isShown && ChapterId.checkIsAmong(each.chapter, words.shelf.chapters))
      .map((each) =>
        createFinding(LawFamily.With, FindingCode.WithNeedUnread, {
          detail: [
            each.chapter,
          ],
          subject: each.subject,
        }),
      ),
  };
};

const listFactTypeNeeds = (words: BookWords, factType: FactTypeRecord): ReadonlySet<string> =>
  new Set(
    listConceptsChapters(
      words,
      factType.roles.map((role) => role.concept),
    ),
  );

interface RuleNeedsQuestion {
  readonly chapters: ChapterWords;
  readonly factTypes: ReadonlyMap<string | undefined, FactTypeRecord>;
  readonly named: ReadonlySet<string | undefined>;
  readonly rule: RuleRecord;
  readonly rules: ReadonlyMap<string | undefined, RuleRecord>;
}

const listRuleNeeds = (words: BookWords, question: RuleNeedsQuestion): ReadonlySet<string> => {
  const { rule } = question;
  const factType = question.factTypes.get(rule.factType);
  const target = question.rules.get(rule.tightens);

  return new Set([
    ...listConceptsChapters(words, question.named),
    ...(factType === undefined
      ? []
      : [
          factType.place.chapter,
          ...factType.with,
          ...listFactTypeNeeds(words, factType),
        ]),
    ...(target === undefined
      ? []
      : [
          target.place.chapter,
          ...target.with,
        ]),
    ...ChapterWords.listMentionedChapters(question.chapters, rule.statement),
  ]);
};

interface ConceptNeedsQuestion {
  readonly chapters: ChapterWords;
  readonly concept: ConceptRecord;
  readonly defines: ReadonlySet<string>;
}

const listConceptNeeds = (
  words: BookWords,
  question: ConceptNeedsQuestion,
): ReadonlySet<string> => {
  const { concept } = question;
  const written = new Set(
    // Stryker disable next-line StringLiteral: a concept with no definition writes no chapter, nor does the mutant's text
    ChapterWords.listMentionedChapters(question.chapters, concept.definition ?? ''),
  );

  return new Set([
    ...listConceptsChapters(words, [
      concept.kindOf,
      ...concept.partOf,
      ...question.defines,
    ]),
    ...concept.with.filter((chapter) => written.has(chapter)),
  ]);
};

const listSpecificChapterFindings = (
  words: BookWords,
  chapters: ChapterWords,
  rules: readonly RuleRecord[],
): readonly Finding[] =>
  rules.flatMap((rule) => {
    const conditions = Shelf.closeChapters(words.shelf, [
      rule.place.chapter,
      ...ChapterId.readAll(rule.with),
    ]);

    return ChapterId.readAll(chapters.patterns.keys())
      .filter(
        (chapter) =>
          !conditions.has(chapter) &&
          Shelf.checkIsMoreSpecific(words.shelf, {
            chapter,
            than: rule.place.chapter,
          }),
      )
      .flatMap((chapter) =>
        [
          {
            field: 'statement',
            text: rule.statement,
          },
          {
            field: 'why',
            text: rule.why,
          },
          {
            field: 'examples',
            text: rule.examples,
          },
        ]
          .filter(
            ({ text }) =>
              // Stryker disable next-line StringLiteral: a shorter stem only lets more texts on to checkNamesChapter
              text.toLowerCase().includes(chapter.split('-')[0] ?? chapter) &&
              ChapterWords.checkNamesChapter(chapters, {
                chapter,
                text,
              }),
          )
          .map(({ field }) =>
            createFinding(LawFamily.Scope, FindingCode.NamesSpecificChapter, {
              detail: [
                chapter,
                field,
              ],
              subject: rule.id,
            }),
          ),
      );
  });

export {
  listConceptNeeds,
  listFactTypeNeeds,
  listRuleNeeds,
  listSpecificChapterFindings,
  listWithNeedFindings,
};
