import { describe, expect, it } from 'bun:test';

import { listReachedNodes } from '../graph.utils';

const edges: ReadonlyMap<string, readonly string[]> = new Map([
  [
    'a',
    [
      'b',
    ],
  ],
  [
    'b',
    [
      'c',
      'a',
    ],
  ],
  [
    'c',
    [],
  ],
  [
    'd',
    [
      'd',
    ],
  ],
  [
    'e',
    [
      'ghost',
    ],
  ],
]);

describe('listReachedNodes', () => {
  it.each<{
    readonly condition: string;
    readonly reached: readonly string[];
    readonly start: readonly string[];
  }>([
    {
      condition: 'when the path from the start runs on past one step',
      reached: [
        'b',
        'c',
        'a',
      ],
      start: [
        'a',
      ],
    },
    {
      condition: 'when the start leads nowhere',
      reached: [],
      start: [
        'c',
      ],
    },
    {
      condition: 'when a node leads to itself',
      reached: [
        'd',
      ],
      start: [
        'd',
      ],
    },
    {
      condition: 'when the start has no edges',
      reached: [],
      start: [
        'ghost',
      ],
    },
    {
      condition: 'when the path reaches a node that has no edges',
      reached: [
        'ghost',
      ],
      start: [
        'e',
      ],
    },
    {
      condition: 'when there is no start',
      reached: [],
      start: [],
    },
  ])(
    'should give every node a step or more from the start reaches $condition',
    ({ reached, start }) => {
      // Act
      const found = listReachedNodes(start, (node) => edges.get(node));

      // Assert
      expect(found).toStrictEqual(new Set(reached));
    },
  );
});
