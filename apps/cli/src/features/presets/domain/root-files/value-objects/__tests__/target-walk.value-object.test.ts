import { describe, expect, it } from 'bun:test';

import { EditKind } from '../../../shared/value-objects';
import type { Walk } from '../target-walk.value-object';
import { TargetWalk } from '../target-walk.value-object';

const buildWalk = (): Walk => ({
  declined: new Map(),
  edits: [],
  lists: new Set(),
  reports: [],
});

describe('TargetWalk.removeItems', () => {
  it('should remove each item by its index, the last first, when several go', () => {
    // Arrange
    const walk = buildWalk();

    // Act
    TargetWalk.removeItems(
      walk,
      {
        current: [
          'a',
          'p',
          'b',
        ],
        path: [
          {
            k: 'l',
          },
        ],
      },
      new Set([
        0,
        2,
      ]),
    );

    // Assert
    expect(walk.edits).toStrictEqual([
      {
        index: 2,
        kind: EditKind.RemoveItem,
        leaf: [
          {
            k: 'l',
          },
          {
            i: 'b',
          },
        ],
        list: [
          {
            k: 'l',
          },
        ],
      },
      {
        index: 0,
        kind: EditKind.RemoveItem,
        leaf: [
          {
            k: 'l',
          },
          {
            i: 'a',
          },
        ],
        list: [
          {
            k: 'l',
          },
        ],
      },
    ]);
  });
});
