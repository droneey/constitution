import { describe, expect, it } from 'bun:test';

import { listReachedNodes } from '../graph.utils';

// Why: each node is one letter, so its edges are a text of them.
const edges: ReadonlyMap<string, string> = new Map(
  Object.entries({
    a: 'b',
    b: 'ca',
    c: '',
    d: 'd',
    e: 'z',
  }),
);

describe('listReachedNodes', () => {
  it.each([
    {
      condition: 'the path from the start runs on past one step',
      reached: 'bca',
      start: 'a',
    },
    {
      condition: 'the start leads nowhere',
      reached: '',
      start: 'c',
    },
    {
      condition: 'a node leads to itself',
      reached: 'd',
      start: 'd',
    },
    {
      condition: 'the start has no edges',
      reached: '',
      start: 'z',
    },
    {
      condition: 'the path reaches a node that has no edges',
      reached: 'z',
      start: 'e',
    },
    {
      condition: 'there is no start',
      reached: '',
      start: '',
    },
  ])(
    'should give every node a step or more from the start reaches when $condition',
    ({ reached, start }) => {
      // Act
      const found = listReachedNodes(start, (node) => edges.get(node));

      // Assert
      expect(found).toStrictEqual(new Set(reached));
    },
  );
});
