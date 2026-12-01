import { describe, expect, it } from 'bun:test';

import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { ConceptGraph } from '../concept-graph.value-object';

const graph: ConceptGraph = {
  genera: new Map([
    [
      'function',
      new Set([
        'code',
      ]),
    ],
    [
      'code',
      new Set([
        'artefact',
      ]),
    ],
  ]),
  wholes: new Map(),
};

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
  it.each<{
    readonly condition: string;
    readonly concept: string;
    readonly genus: string;
    readonly isKind: boolean;
  }>([
    {
      condition: 'the genus is the concept itself',
      concept: 'function',
      genus: 'function',
      isKind: true,
    },
    {
      condition: 'the genus lies two levels above',
      concept: 'function',
      genus: 'artefact',
      isKind: true,
    },
    {
      condition: 'the genus lies below',
      concept: 'artefact',
      genus: 'function',
      isKind: false,
    },
    {
      condition: 'the concept has no genus',
      concept: 'test',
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
  it.each<{
    readonly condition: string;
    readonly a: string;
    readonly b: string;
    readonly isKin: boolean;
  }>([
    {
      condition: 'the first is the genus of the second',
      a: 'code',
      b: 'function',
      isKin: true,
    },
    {
      condition: 'the first is a kind of the second',
      a: 'function',
      b: 'code',
      isKin: true,
    },
    {
      condition: 'neither is a kind of the other',
      a: 'test',
      b: 'function',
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
      condition: 'when no concept is its own genus or whole',
      found: [],
      given: graph,
    },
    {
      condition: 'when two concepts are each the genus of the other',
      found: [
        {
          code: FindingCode.GenusCycle,
          detail: [
            'b',
          ],
          family: LawFamily.Vocabulary,
          subject: 'a',
        },
        {
          code: FindingCode.GenusCycle,
          detail: [
            'a',
          ],
          family: LawFamily.Vocabulary,
          subject: 'b',
        },
      ],
      given: {
        genera: new Map([
          [
            'a',
            new Set([
              'b',
            ]),
          ],
          [
            'b',
            new Set([
              'a',
            ]),
          ],
          [
            'c',
            new Set([
              'b',
            ]),
          ],
        ]),
        wholes: new Map(),
      },
    },
    {
      condition: 'when two concepts are each a part of the other',
      found: [
        {
          code: FindingCode.PartCycle,
          detail: [
            'y',
          ],
          family: LawFamily.Vocabulary,
          subject: 'x',
        },
        {
          code: FindingCode.PartCycle,
          detail: [
            'x',
          ],
          family: LawFamily.Vocabulary,
          subject: 'y',
        },
      ],
      given: {
        genera: new Map(),
        wholes: new Map([
          [
            'x',
            new Set([
              'y',
            ]),
          ],
          [
            'y',
            new Set([
              'x',
            ]),
          ],
        ]),
      },
    },
    {
      condition: 'when a concept is a part of itself, as a folder module holds folder modules',
      found: [],
      given: {
        genera: new Map(),
        wholes: new Map([
          [
            'folder-module',
            new Set([
              'folder-module',
            ]),
          ],
        ]),
      },
    },
  ])('should find every cycle of genera or wholes $condition', ({ found, given }) => {
    // Act
    const findings = ConceptGraph.listCycleFindings(given);

    // Assert
    expect(findings).toStrictEqual(found);
  });
});
