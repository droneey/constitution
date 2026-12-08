import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import { MutationScopeKind } from '../../../domain/mutation-scope/value-objects';
import { UnitRelativePath } from '../../../domain/unit-specs/value-objects';
import { OUTSIDE_CHANGE_REASON } from '../changed-lines-ignorer.messages.ts';
import { createChangedLinesIgnorer } from '../changed-lines-ignorer.ts';

const UNIT_FOLDER_PATH = '/work/unit';

const ignorer = createChangedLinesIgnorer({
  fileDescriptions: {},
  findMutationScope: () => ({
    kind: MutationScopeKind.Change,
    lineNumbersByPath: new Map([
      [
        UnitRelativePath.create('src/order.ts'),
        [
          4,
        ],
      ],
    ]),
    wholePaths: new Set(),
  }),
  unitFolderPath: UNIT_FOLDER_PATH,
});

// Why: the shape of Babel's path of a node, as Stryker hands it to an ignorer.
const createNodePath = (fileName: string, firstLine: number, lastLine: number) => ({
  hub: {
    file: {
      opts: {
        filename: fileName,
      },
    },
  },
  node: {
    loc: {
      end: {
        column: 1,
        line: lastLine,
      },
      start: {
        column: 0,
        line: firstLine,
      },
    },
    type: 'Identifier',
  },
});

describe('createChangedLinesIgnorer', () => {
  it('should measure the change against the files of the unit Stryker mutates', () => {
    // Arrange
    const mutatedPathSets: ReadonlySet<UnitRelativePath>[] = [];

    // Act
    createChangedLinesIgnorer({
      fileDescriptions: {
        [join(UNIT_FOLDER_PATH, 'src/order.ts')]: {
          mutate: true,
        },
        [join(UNIT_FOLDER_PATH, 'src/price.ts')]: {
          mutate: [
            {
              end: {
                column: 0,
                line: 4,
              },
              start: {
                column: 0,
                line: 2,
              },
            },
          ],
        },
        [join(UNIT_FOLDER_PATH, 'src/__tests__/order.test.ts')]: {
          mutate: false,
        },
        '/work/other/src/shop.ts': {
          mutate: true,
        },
      },
      findMutationScope: (mutatedPaths) => {
        mutatedPathSets.push(mutatedPaths);

        return {
          kind: MutationScopeKind.Whole,
        };
      },
      unitFolderPath: UNIT_FOLDER_PATH,
    });

    // Assert
    expect(mutatedPathSets).toStrictEqual([
      new Set([
        UnitRelativePath.create('src/order.ts'),
        UnitRelativePath.create('src/price.ts'),
      ]),
    ]);
  });

  it.each([
    {
      condition: 'its lines end before the changed line',
      path: createNodePath(join(UNIT_FOLDER_PATH, 'src/order.ts'), 1, 3),
    },
    {
      condition: 'its lines start after the changed line',
      path: createNodePath(join(UNIT_FOLDER_PATH, 'src/order.ts'), 5, 9),
    },
    {
      condition: 'its file is one the change leaves alone',
      path: createNodePath(join(UNIT_FOLDER_PATH, 'src/shop.ts'), 1, 9),
    },
  ])('should leave the node out, with the reason, when $condition', ({ path }) => {
    // Act
    const reason = ignorer.shouldIgnore(path);

    // Assert
    expect({
      isLeftOut: Boolean(reason),
      reason,
    }).toStrictEqual({
      isLeftOut: true,
      reason: OUTSIDE_CHANGE_REASON,
    });
  });

  it.each([
    {
      condition: 'its lines span the changed line',
      path: createNodePath(join(UNIT_FOLDER_PATH, 'src/order.ts'), 3, 5),
    },
    {
      condition: 'its file lies outside the unit',
      path: createNodePath('/work/other/src/shop.ts', 1, 9),
    },
    {
      condition: 'Babel built it with no lines',
      path: {
        hub: createNodePath(join(UNIT_FOLDER_PATH, 'src/shop.ts'), 1, 1).hub,
        node: {
          type: 'Identifier',
        },
      },
    },
    {
      condition: 'Babel names no file for it',
      path: {
        node: createNodePath(join(UNIT_FOLDER_PATH, 'src/shop.ts'), 1, 1).node,
      },
    },
  ])('should keep the node when $condition', ({ path }) => {
    // Act
    const reason = ignorer.shouldIgnore(path);

    // Assert
    expect(reason).toBeUndefined();
  });
});
