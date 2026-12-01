import type { Finding } from '../../finding/value-objects';
import { createFinding, FindingCode, LawFamily } from '../../finding/value-objects';
import { listReachedNodes } from '../../shared/utils';

interface ConceptGraph {
  readonly genera: ReadonlyMap<string, ReadonlySet<string>>;
  readonly wholes: ReadonlyMap<string, ReadonlySet<string>>;
}

const walkFrom = (
  edges: ReadonlyMap<string, ReadonlySet<string>>,
  start: string,
): ReadonlySet<string> =>
  listReachedNodes(
    [
      start,
    ],
    (node) => edges.get(node) ?? [],
  );

const listGenera = (graph: ConceptGraph, concept: string): ReadonlySet<string> =>
  walkFrom(graph.genera, concept);

const listWholes = (graph: ConceptGraph, concept: string): ReadonlySet<string> =>
  walkFrom(graph.wholes, concept);

const listKinds = (graph: ConceptGraph, concept: string): ReadonlySet<string> =>
  new Set([
    concept,
    ...listGenera(graph, concept),
  ]);

interface KindQuestion {
  readonly concept: string;
  readonly genus: string;
}

const checkIsKindOf = (graph: ConceptGraph, { concept, genus }: KindQuestion): boolean =>
  concept === genus || listGenera(graph, concept).has(genus);

const checkIsKin = (graph: ConceptGraph, a: string, b: string): boolean =>
  checkIsKindOf(graph, {
    concept: a,
    genus: b,
  }) ||
  checkIsKindOf(graph, {
    concept: b,
    genus: a,
  });

const listCycleFindings = (graph: ConceptGraph): readonly Finding[] => [
  ...[
    ...graph.genera,
  ].flatMap(([concept, genera]) =>
    [
      ...genera,
    ]
      .filter((genus) => listGenera(graph, genus).has(concept))
      .map((genus) =>
        createFinding(LawFamily.Vocabulary, FindingCode.GenusCycle, {
          detail: [
            genus,
          ],
          subject: concept,
        }),
      ),
  ),
  ...[
    ...graph.wholes,
  ].flatMap(([concept, wholes]) =>
    [
      ...wholes,
    ]
      .filter((whole) => whole !== concept && listWholes(graph, whole).has(concept))
      .map((whole) =>
        createFinding(LawFamily.Vocabulary, FindingCode.PartCycle, {
          detail: [
            whole,
          ],
          subject: concept,
        }),
      ),
  ),
];

const ConceptGraph = {
  checkIsKin,
  checkIsKindOf,
  listCycleFindings,
  listGenera,
  listKinds,
};

export { ConceptGraph };
