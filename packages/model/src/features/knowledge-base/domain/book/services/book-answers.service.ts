import { ConceptGraph } from '../../concept/value-objects';
import { MarkerRecord } from '../../marker/value-objects';
import { RecordId } from '../../record/value-objects';
import type { RuleRecord } from '../../rule/value-objects';
import { Level } from '../../rule/value-objects';
import { compareCodePoints } from '../../shared/utils';
import { listParameterReads } from '../../statement/value-objects';
import type { BookAnswers, ReadBook } from '../value-objects';

const listMarked = (markers: readonly MarkerRecord[]): ReadonlySet<string> =>
  // Stryker disable next-line ArrayDeclaration: a marker of no concept would add a name no concept bears, which serves none
  new Set(markers.flatMap((marker) => marker.concept ?? []));

// Why: a rule of no subject is looked up too, and none serves it.
const listServed = (
  graph: ConceptGraph,
  concepts: readonly string[],
  marked: ReadonlySet<string>,
): ReadonlySet<string | undefined> =>
  // Why: `part-of` gives no place, so a part is reached only by its own markers and its kinds' (MODEL 166).
  new Set(
    concepts.filter((concept) =>
      [
        ...marked,
      ].some((kind) => ConceptGraph.checkIsKindOf(graph, kind, concept)),
    ),
  );

const listCandidates = (
  graph: ConceptGraph,
  rules: readonly RuleRecord[],
): BookAnswers['candidates'] => {
  const sorted = rules
    .flatMap(({ about: { concept }, factType, id }) =>
      concept === undefined || factType === undefined
        ? []
        : [
            {
              concept,
              factType,
              id,
            },
          ],
    )
    .sort((a, b) => compareCodePoints(a.id, b.id));

  return sorted.flatMap((a, index) =>
    sorted
      .slice(index + 1)
      .filter(
        (b) => a.factType === b.factType && ConceptGraph.checkIsKin(graph, a.concept, b.concept),
      )
      .map(
        (b) =>
          [
            a.id,
            b.id,
          ] as const,
      ),
  );
};

const listBookAnswers = (read: ReadBook, graph: ConceptGraph): BookAnswers => {
  const rules = read.rules;
  const concepts = read.concepts.map((concept) => concept.id);
  const served = listServed(
    graph,
    concepts,
    listMarked(read.markers.filter((marker) => marker.pattern !== undefined)),
  );
  const contentConcepts = listMarked(read.markers.filter(MarkerRecord.checkIsContent));
  const servedWithRanges = listServed(graph, concepts, contentConcepts);
  const held = new Set(read.presets.entries.map((entry) => entry.rule));
  const heldWhole = new Set(
    read.presets.entries.filter((entry) => entry.isWhole).map((entry) => entry.rule),
  );

  return {
    candidates: listCandidates(graph, rules),
    conceptsWithoutContent: concepts.filter(
      (concept) => !(RecordId.checkIsQualified(concept) || contentConcepts.has(concept)),
    ),
    reachedOnlyByPath: rules
      .filter(({ about: { concept } }) => served.has(concept) && !servedWithRanges.has(concept))
      .map((rule) => rule.id),
    unmetered: rules
      .filter(
        (rule) =>
          rule.level === Level.Must &&
          listParameterReads(rule.statement).size === 0 &&
          !held.has(rule.id),
      )
      .map((rule) => rule.id),
    unreached: rules.flatMap(({ about: { concept }, id }) =>
      concept === undefined || served.has(concept)
        ? []
        : [
            {
              about: concept,
              isHeldWhole: heldWhole.has(id),
              rule: id,
            },
          ],
    ),
  };
};

export { listBookAnswers };
