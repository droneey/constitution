import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import type { DeclinedLeaf } from '../declined-leaves.value-object';
import { DeclinedLeaves } from '../declined-leaves.value-object';

describe('DeclinedLeaves.create', () => {
  it.each<{
    readonly answer: YamlValue | undefined;
    readonly condition: string;
    readonly declined: YamlValue | undefined;
    readonly leaves: ReadonlyMap<string, readonly DeclinedLeaf[]>;
  }>([
    {
      answer: new Map([
        [
          'a',
          1,
        ],
      ]),
      condition: 'when the books own one of the declined leaves',
      declined: new Map([
        [
          'a',
          1,
        ],
        [
          'b',
          2,
        ],
      ]),
      leaves: new Map([
        [
          '[{"k":"b"}]',
          [
            {
              leaf: [
                {
                  k: 'b',
                },
              ],
              value: 2,
            },
          ],
        ],
      ]),
    },
    {
      answer: undefined,
      condition: 'when no answer names the file and its whole text is declined',
      declined: 'old\n',
      leaves: new Map([
        [
          '[]',
          [
            {
              leaf: [],
              value: 'old\n',
            },
          ],
        ],
      ]),
    },
    {
      answer: new Map([
        [
          'a',
          1,
        ],
      ]),
      condition: 'when nothing is declined',
      declined: undefined,
      leaves: new Map(),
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
      expect(created).toStrictEqual(leaves);
    },
  );
});
