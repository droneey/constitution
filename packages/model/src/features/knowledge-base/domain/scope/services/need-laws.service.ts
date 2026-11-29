import type { ConceptRecord } from '../../concept/value-objects';
import type { FactTypeRecord } from '../../fact-type/value-objects';
import type { RuleRecord } from '../../rule/value-objects';
import { mapById } from '../../shared/utils';
import type { BookWords, ChapterWords, RuleTerms } from '../../vocabulary/value-objects';
import {
  listConceptNeeds,
  listFactTypeNeeds,
  listRuleNeeds,
  listWithNeedFindings,
} from './with-laws.service';

interface DefinedTerms {
  readonly concept: ConceptRecord;
  readonly terms: {
    readonly names: ReadonlySet<string>;
  };
}

interface RuleTermsOf {
  readonly rule: RuleRecord;
  readonly terms: RuleTerms;
}

interface NeedsReading {
  readonly chapters: ChapterWords;
  readonly definitions: readonly DefinedTerms[];
  readonly factTypes: ReadonlyMap<string, FactTypeRecord>;
  readonly ruleTerms: readonly RuleTermsOf[];
}

const listNeedFindings = (
  words: BookWords,
  reading: NeedsReading,
  factTypes: readonly FactTypeRecord[],
): ReturnType<typeof listWithNeedFindings> => {
  const { chapters } = reading;
  const rules = mapById(reading.ruleTerms.map(({ rule }) => rule));

  return listWithNeedFindings(words, [
    ...reading.ruleTerms.map(({ rule, terms }) => ({
      needs: listRuleNeeds(words, {
        chapters,
        factTypes: reading.factTypes,
        named: new Set([
          ...terms.uses,
          ...terms.exempts,
          ...terms.outside,
          rule.about.concept,
        ]),
        rule,
        rules,
      }),
      record: rule,
    })),
    ...reading.definitions.map(({ concept, terms }) => ({
      needs: listConceptNeeds(words, {
        chapters,
        concept,
        defines: terms.names,
      }),
      record: concept,
    })),
    ...factTypes.map((factType) => ({
      needs: listFactTypeNeeds(words, factType),
      record: factType,
    })),
  ]);
};

export { listNeedFindings };
