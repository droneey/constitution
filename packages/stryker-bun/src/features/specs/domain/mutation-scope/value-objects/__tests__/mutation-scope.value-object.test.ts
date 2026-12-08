import { describe, expect, it } from 'bun:test';

import { UnitRelativePath } from '../../../unit-specs/value-objects';
import { MutationScope, MutationScopeKind } from '../mutation-scope.value-object.ts';

const orderPath = UnitRelativePath.create('src/order.ts');
const pricePath = UnitRelativePath.create('src/price.ts');
const shopPath = UnitRelativePath.create('src/shop.ts');

const changeScope: MutationScope = {
  kind: MutationScopeKind.Change,
  lineNumbersByPath: new Map([
    [
      orderPath,
      [
        4,
        9,
      ],
    ],
  ]),
  wholePaths: new Set([
    pricePath,
  ]),
};

describe('MutationScope.checkReaches', () => {
  it.each([
    {
      condition: 'the node starts on a changed line',
      filePath: orderPath,
      firstLine: 4,
      lastLine: 6,
    },
    {
      condition: 'the node ends on a changed line',
      filePath: orderPath,
      firstLine: 7,
      lastLine: 9,
    },
    {
      condition: 'the node spans a changed line',
      filePath: orderPath,
      firstLine: 1,
      lastLine: 20,
    },
    {
      condition: 'the change mutates its file whole',
      filePath: pricePath,
      firstLine: 1,
      lastLine: 1,
    },
  ])('should reach the node when $condition', ({ filePath, firstLine, lastLine }) => {
    // Act
    const isReached = MutationScope.checkReaches(changeScope, filePath, {
      firstLine,
      lastLine,
    });

    // Assert
    expect(isReached).toBeTrue();
  });

  it.each([
    {
      condition: 'the node lies between changed lines',
      filePath: orderPath,
      firstLine: 5,
      lastLine: 8,
    },
    {
      condition: 'the node ends before the first changed line',
      filePath: orderPath,
      firstLine: 1,
      lastLine: 3,
    },
    {
      condition: 'the change leaves its file alone',
      filePath: shopPath,
      firstLine: 1,
      lastLine: 20,
    },
  ])('should not reach the node when $condition', ({ filePath, firstLine, lastLine }) => {
    // Act
    const isReached = MutationScope.checkReaches(changeScope, filePath, {
      firstLine,
      lastLine,
    });

    // Assert
    expect(isReached).toBeFalse();
  });

  it('should reach every node when the scope is the whole unit', () => {
    // Act
    const isReached = MutationScope.checkReaches(
      {
        kind: MutationScopeKind.Whole,
      },
      shopPath,
      {
        firstLine: 1,
        lastLine: 1,
      },
    );

    // Assert
    expect(isReached).toBeTrue();
  });
});
