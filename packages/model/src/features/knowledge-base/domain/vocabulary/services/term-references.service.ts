import type { ConceptRecord } from '../../concept/value-objects';
import type { RecordKey, Reference } from '../../contents/value-objects';
import { RecordKind, ReferenceVia } from '../../contents/value-objects';
import type { RuleRecord } from '../../rule/value-objects';
import type { RuleTerms } from '../value-objects';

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

interface TermsReading {
  readonly definitions: readonly DefinedTerms[];
  readonly ruleTerms: readonly RuleTermsOf[];
}

const referFrom =
  (from: RecordKey, via: ReferenceVia) =>
  (target: string): Reference => ({
    from,
    to: {
      id: target,
      kind: RecordKind.Concept,
    },
    via,
  });

const listTermReferences = (reading: TermsReading): readonly Reference[] => [
  ...reading.definitions.flatMap(({ concept, terms }) =>
    [
      ...terms.names,
    ].map(
      referFrom(
        {
          id: concept.id,
          kind: RecordKind.Concept,
        },
        ReferenceVia.Definition,
      ),
    ),
  ),
  ...reading.ruleTerms.flatMap(({ rule, terms }) =>
    [
      [
        ReferenceVia.Uses,
        terms.uses,
      ] as const,
      [
        ReferenceVia.Exempts,
        terms.exempts,
      ] as const,
    ].flatMap(([via, concepts]) =>
      [
        ...concepts,
      ].map(
        referFrom(
          {
            id: rule.id,
            kind: RecordKind.Rule,
          },
          via,
        ),
      ),
    ),
  ),
  ...reading.ruleTerms.flatMap(({ rule, terms }) =>
    terms.outside.map(
      referFrom(
        {
          id: rule.id,
          kind: RecordKind.Rule,
        },
        ReferenceVia.Bold,
      ),
    ),
  ),
];

export { listTermReferences };
