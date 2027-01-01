import type { ReadBook } from '../../book/value-objects';
import type { BookLiterals, Reference } from '../../contents/value-objects';
import type { FactTypeRecord } from '../../fact-type/value-objects';
import type { Finding } from '../../finding/value-objects';
import { listLayoutFindings } from '../../marker/services';
import { listCollisionFindings } from '../../parameter/services';
import type { RuleRecord } from '../../rule/value-objects';
import { listNeedFindings, listSpecificChapterFindings } from '../../scope/services';
import { mapById } from '../../shared/utils';
import { coreChapter } from '../../shelf/value-objects';
import {
  listBareParameterFindings,
  listDefaultFindings,
  listLiteralInStatementFindings,
  listRuleIdFindings,
  listSpanFindings,
} from '../../statement/services';
import type { ConceptDefinition } from '../../vocabulary/services';
import {
  listAboutFindings,
  listDefinitionFindings,
  listNearDuplicateNotes,
  listTermFindings,
  listTermReferences,
  listWordFindings,
} from '../../vocabulary/services';
import type { BookWords } from '../../vocabulary/value-objects';
import { ChapterWords, DefinitionTerms, RuleTerms } from '../../vocabulary/value-objects';

interface BookWording {
  readonly findings: readonly Finding[];
  readonly notes: readonly Finding[];
  readonly references: readonly Reference[];
}

interface WordingReading {
  readonly chapters: ChapterWords;
  readonly definitions: readonly ConceptDefinition[];
  readonly factTypes: ReadonlyMap<string, FactTypeRecord>;
  readonly literals: BookLiterals;
  readonly ruleTerms: readonly {
    readonly rule: RuleRecord;
    readonly terms: RuleTerms;
  }[];
  readonly words: BookWords;
}

const readWording = (read: ReadBook, words: BookWords): WordingReading => ({
  chapters: ChapterWords.create(
    read.chapters.map((chapter) => chapter.id).filter((chapter) => chapter !== coreChapter),
    {
      index: words.index,
      rules: read.rules,
    },
  ),
  definitions: read.concepts.map((concept) => ({
    concept,
    terms: DefinitionTerms.read(words, concept),
  })),
  factTypes: mapById(read.factTypes),
  literals: {
    chapters: mapById(read.chapters),
    markers: read.markers,
    parameters: mapById(read.parameters),
    rules: read.rules,
  },
  ruleTerms: read.rules.map((rule) => ({
    rule,
    terms: RuleTerms.read(words, rule),
  })),
  words,
});

const listWordingFindings = (read: ReadBook, words: BookWords): BookWording => {
  const reading = readWording(read, words);
  const { literals } = reading;
  const termFindings = reading.ruleTerms.map(({ rule, terms }) => listTermFindings(rule, terms));
  const spans = listSpanFindings(words, literals);
  const needs = listNeedFindings(reading.words, reading, read.factTypes);

  return {
    findings: [
      ...listWordFindings(words, read.rules),
      ...listDefinitionFindings(reading.definitions),
      ...termFindings.flatMap((each) => each.findings),
      ...reading.ruleTerms.flatMap(({ rule, terms }) =>
        listAboutFindings(words, {
          factTypes: reading.factTypes,
          rule,
          uses: terms.uses,
        }),
      ),
      ...listRuleIdFindings(literals),
      ...listBareParameterFindings(read.rules),
      ...listLiteralInStatementFindings(literals),
      ...spans.findings,
      ...listDefaultFindings(words, literals, read.concepts),
      ...listLayoutFindings(read.markers),
      ...needs.findings,
      ...listSpecificChapterFindings(words, reading.chapters, read.rules),
      ...listCollisionFindings(words, literals, read.places),
    ],
    notes: [
      ...needs.notes,
      ...termFindings.flatMap((each) => each.notes),
      ...spans.notes,
      ...listNearDuplicateNotes(read.rules),
    ],
    references: listTermReferences(reading),
  };
};

export { listWordingFindings };
