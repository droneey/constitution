import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import type { LeafPath } from '../../../shared/value-objects';
import { Difference } from '../difference.value-object';

describe('Difference.listLeaves', () => {
  it.each<{
    readonly actual: YamlValue;
    readonly condition: string;
    readonly expected: YamlValue;
    readonly leaves: readonly LeafPath[];
  }>([
    {
      actual: new Map<string, YamlValue>([
        [
          'r',
          new Map([
            [
              'a',
              1,
            ],
          ]),
        ],
        [
          'old',
          true,
        ],
      ]),
      condition: 'when a key differs deep and keys are on one side only',
      expected: new Map<string, YamlValue>([
        [
          'r',
          new Map([
            [
              'a',
              2,
            ],
          ]),
        ],
        [
          'l',
          [],
        ],
      ]),
      leaves: [
        [
          {
            k: 'r',
          },
          {
            k: 'a',
          },
        ],
        [
          {
            k: 'l',
          },
        ],
        [
          {
            k: 'old',
          },
        ],
      ],
    },
    {
      actual: [
        2,
      ],
      condition: 'when two lists differ',
      expected: [
        1,
      ],
      leaves: [
        [],
      ],
    },
    {
      actual: new Map(),
      condition: 'when a key holds a null on one side only',
      expected: new Map([
        [
          'a',
          undefined,
        ],
      ]),
      leaves: [
        [
          {
            k: 'a',
          },
        ],
      ],
    },
    {
      actual: 1,
      condition: 'when a map meets a scalar',
      expected: new Map([
        [
          'a',
          1,
        ],
      ]),
      leaves: [
        [],
      ],
    },
    {
      actual: new Map([
        [
          'a',
          1,
        ],
      ]),
      condition: 'when the trees are equal',
      expected: new Map([
        [
          'a',
          1,
        ],
      ]),
      leaves: [],
    },
  ])(
    'should name the shallowest leaves where the trees differ $condition',
    ({ actual, expected, leaves }) => {
      // Act
      const listed = Difference.listLeaves({
        actual,
        expected,
      });

      // Assert
      expect(listed).toStrictEqual(leaves);
    },
  );
});
