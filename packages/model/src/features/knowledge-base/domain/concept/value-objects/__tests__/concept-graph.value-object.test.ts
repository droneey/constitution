import { describe, expect, it } from 'bun:test';

import { YamlValue } from '../../../document/value-objects';
import { readYamlMap } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { ConceptGraph } from '../concept-graph.value-object';

const readEdges = (text: string): ConceptGraph['genera'] =>
  new Map(
    [
      ...readYamlMap(text),
    ].map(([node, reached]) => [
      node,
      new Set(YamlValue.listTexts(reached)),
    ]),
  );

const readGraph = (genera: string, wholes = '{}'): ConceptGraph => ({
  genera: readEdges(genera),
  wholes: readEdges(wholes),
});

const graph = readGraph('{ function: [code], code: [artefact] }');

const buildGenusCycle = prepareFinding(LawFamily.Vocabulary, FindingCode.GenusCycle);

const buildPartCycle = prepareFinding(LawFamily.Vocabulary, FindingCode.PartCycle);

describe('ConceptGraph.listKinds', () => {
  it('should list the concept itself and then every genus above it', () => {
    // Act
    const kinds = ConceptGraph.listKinds(graph, 'function');

    // Assert
    expect([
      ...kinds,
    ]).toStrictEqual([
      'function',
      'code',
      'artefact',
    ]);
  });
});

describe('ConceptGraph.checkIsKindOf', () => {
  it.each([
    {
      concept: 'function',
      condition: 'the genus is the concept itself',
      genus: 'function',
      isKind: true,
    },
    {
      concept: 'function',
      condition: 'the genus lies two levels above',
      genus: 'artefact',
      isKind: true,
    },
    {
      concept: 'artefact',
      condition: 'the genus lies below',
      genus: 'function',
      isKind: false,
    },
    {
      concept: 'test',
      condition: 'the concept has no genus',
      genus: 'code',
      isKind: false,
    },
  ])(
    'should hold $concept a kind of $genus: $isKind when $condition',
    ({ concept, genus, isKind }) => {
      // Act
      const answer = ConceptGraph.checkIsKindOf(graph, {
        concept,
        genus,
      });

      // Assert
      expect(answer).toBe(isKind);
    },
  );
});

describe('ConceptGraph.checkIsKin', () => {
  it.each([
    {
      a: 'code',
      b: 'function',
      condition: 'the first is the genus of the second',
      isKin: true,
    },
    {
      a: 'function',
      b: 'code',
      condition: 'the first is a kind of the second',
      isKin: true,
    },
    {
      a: 'test',
      b: 'function',
      condition: 'neither is a kind of the other',
      isKin: false,
    },
  ])('should hold $a and $b kin: $isKin when $condition', ({ a, b, isKin }) => {
    // Act
    const answer = ConceptGraph.checkIsKin(graph, a, b);

    // Assert
    expect(answer).toBe(isKin);
  });
});

describe('ConceptGraph.listCycleFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly given: ConceptGraph;
  }>([
    {
      condition: 'no concept is its own genus or whole',
      found: [],
      given: graph,
    },
    {
      condition: 'two concepts are each the genus of the other',
      found: [
        buildGenusCycle('a', 'b'),
        buildGenusCycle('b', 'a'),
      ],
      given: readGraph('{ a: [b], b: [a], c: [b] }'),
    },
    {
      condition: 'two concepts are each a part of the other',
      found: [
        buildPartCycle('x', 'y'),
        buildPartCycle('y', 'x'),
      ],
      given: readGraph('{}', '{ x: [y], y: [x] }'),
    },
    {
      condition: 'a concept is a part of itself, as a folder module holds folder modules',
      found: [],
      given: readGraph('{}', 'folder-module: [folder-module]'),
    },
  ])('should find every cycle of genera or wholes when $condition', ({ found, given }) => {
    // Act
    const findings = ConceptGraph.listCycleFindings(given);

    // Assert
    expect(findings).toStrictEqual(found);
  });
});
