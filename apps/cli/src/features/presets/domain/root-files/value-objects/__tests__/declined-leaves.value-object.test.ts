import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import { readAt } from '../../../shared/value-objects/__tests__/leaf-path.fixtures';
import { readTree } from '../../../shared/value-objects/__tests__/tree.fixtures';
import type { DeclinedLeaf } from '../declined-leaves.value-object';
import { DeclinedLeaves } from '../declined-leaves.value-object';

describe('DeclinedLeaves.create', () => {
  it.each<{
    readonly answer: YamlValue | undefined;
    readonly condition: string;
    readonly declined: YamlValue | undefined;
    readonly leaves: Readonly<Record<string, readonly DeclinedLeaf[]>>;
  }>([
    {
      answer: readTree('{a: 1}'),
      condition: 'when the books own one of the declined leaves',
      declined: readTree('{a: 1, b: 2}'),
      leaves: {
        '[{"k":"b"}]': [
          {
            leaf: readAt('b'),
            value: 2,
          },
        ],
      },
    },
    {
      answer: undefined,
      condition: 'when no answer names the file and its whole text is declined',
      declined: 'old\n',
      leaves: {
        '[]': [
          {
            leaf: [],
            value: 'old\n',
          },
        ],
      },
    },
    {
      answer: readTree('{a: 1}'),
      condition: 'when nothing is declined',
      declined: undefined,
      leaves: {},
    },
  ])(
    'should list the declined leaves the books do not own $condition',
    ({ answer, declined, leaves }) => {
      // Act
      const created = DeclinedLeaves.create({
        answer,
        declined,
      });

      // Assert
      expect(created).toStrictEqual(new Map(Object.entries(leaves)));
    },
  );
});
