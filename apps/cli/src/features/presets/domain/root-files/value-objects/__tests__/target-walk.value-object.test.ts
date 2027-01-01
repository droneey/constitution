import { describe, expect, it } from 'bun:test';

import type { Edit } from '../../../shared/value-objects';
import { EditKind } from '../../../shared/value-objects';
import { readAt, stepToItem } from '../../../shared/value-objects/__tests__/leaf-path.fixtures';
import { TargetWalk } from '../target-walk.value-object';

describe('TargetWalk.removeItems', () => {
  it('should remove each item by its index, the last first, naming its leaf, when several go', () => {
    // Arrange
    const edits: Edit[] = [];

    // Act
    TargetWalk.removeItems(
      {
        declined: new Map(),
        edits,
        left: [],
        lists: new Set(),
        reports: [],
      },
      {
        current: [
          'a',
          'p',
          'b',
        ],
        path: readAt('l'),
      },
      new Set([
        0,
        2,
      ]),
    );

    // Assert
    expect(edits).toStrictEqual([
      {
        index: 2,
        kind: EditKind.RemoveItem,
        leaf: readAt('l', stepToItem('b')),
        list: readAt('l'),
      },
      {
        index: 0,
        kind: EditKind.RemoveItem,
        leaf: readAt('l', stepToItem('a')),
        list: readAt('l'),
      },
    ]);
  });
});
