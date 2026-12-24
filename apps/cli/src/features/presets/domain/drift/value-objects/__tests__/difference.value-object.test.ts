import { describe, expect, it } from 'bun:test';

import type { LeafPath } from '../../../shared/value-objects';
import { readAt } from '../../../shared/value-objects/__tests__/leaf-path.fixtures';
import { readTree } from '../../../shared/value-objects/__tests__/tree.fixtures';
import { Difference } from '../difference.value-object';

describe('Difference.listLeaves', () => {
  it.each<{
    readonly actual: string;
    readonly condition: string;
    readonly expected: string;
    readonly leaves: readonly LeafPath[];
  }>([
    {
      actual: '{r: {a: 1}, old: true}',
      condition: 'when a key differs deep and keys are on one side only',
      expected: '{r: {a: 2}, l: []}',
      leaves: [
        readAt('r', 'a'),
        readAt('l'),
        readAt('old'),
      ],
    },
    {
      actual: '[2]',
      condition: 'when two lists differ',
      expected: '[1]',
      leaves: [
        [],
      ],
    },
    {
      actual: '{}',
      condition: 'when a key holds a null on one side only',
      expected: '{a: null}',
      leaves: [
        readAt('a'),
      ],
    },
    {
      actual: '1',
      condition: 'when a map meets a scalar',
      expected: '{a: 1}',
      leaves: [
        [],
      ],
    },
    {
      actual: '{a: 1}',
      condition: 'when the trees are equal',
      expected: '{a: 1}',
      leaves: [],
    },
  ])(
    'should name the shallowest leaves where the trees differ $condition',
    ({ actual, expected, leaves }) => {
      // Act
      const listed = Difference.listLeaves({
        actual: readTree(actual),
        expected: readTree(expected),
      });

      // Assert
      expect(listed).toStrictEqual(leaves);
    },
  );
});
