import { describe, expect, it } from 'bun:test';

import { catchFailure } from '#/__tests__/failure.fixtures.ts';

import { MutationScopeKind } from '../../../../domain/mutation-scope/value-objects';
import { UnitRelativePath } from '../../../../domain/unit-specs/value-objects';
import type { FileChange } from '../../../contracts';
import { FileChangeKind } from '../../../contracts';
import { createChangeReaderFake } from '../../../contracts/__tests__/change-reader.fake.ts';
import { createImportGraphFake } from '../../../contracts/__tests__/import-graph.fake.ts';
import { createSpecFinderFake } from '../../../contracts/__tests__/spec-finder.fake.ts';
import { DefectError, SpecSettingsError, SpecSettingsFailure } from '../../../errors';
import { createFindMutationScope } from '../find-mutation-scope.use-case.ts';

const orderSpecPath = UnitRelativePath.create('src/__tests__/order.test.ts');
const shopSpecPath = UnitRelativePath.create('src/__tests__/shop.test.ts');
const orderFixturesPath = UnitRelativePath.create('src/__tests__/order.fixtures.ts');
const surfacePath = UnitRelativePath.create('src/index.ts');
const domainSurfacePath = UnitRelativePath.create('src/domain/index.ts');
const orderPath = UnitRelativePath.create('src/order.ts');
const viewSurfacePath = UnitRelativePath.create('src/view/index.tsx');
const viewPath = UnitRelativePath.create('src/view/view.tsx');
const pricePath = UnitRelativePath.create('src/domain/price.ts');
const shopPath = UnitRelativePath.create('src/shop.ts');

// Why: the two surfaces import each other, as a feature's surface and its domain's may.
const importGraph = createImportGraphFake({
  [orderSpecPath]: [
    surfacePath,
    orderFixturesPath,
    viewSurfacePath,
  ],
  [viewSurfacePath]: [
    viewPath,
  ],
  [shopSpecPath]: [
    shopPath,
  ],
  [orderFixturesPath]: [
    domainSurfacePath,
  ],
  [surfacePath]: [
    orderPath,
    domainSurfacePath,
  ],
  [domainSurfacePath]: [
    pricePath,
    surfacePath,
  ],
  [orderPath]: [
    pricePath,
  ],
});

const specFinder = createSpecFinderFake([
  orderSpecPath,
  shopSpecPath,
]);

const failingSpecFinder = createSpecFinderFake(
  new SpecSettingsError({
    code: SpecSettingsFailure.Missing,
    fileName: 'bunfig.mutation.toml',
  }),
);

const createChange = (
  filePath: string,
  kind: FileChangeKind,
  lineNumbers: readonly number[] = [],
): FileChange => ({
  filePath,
  kind,
  lineNumbers,
});

const createChangeScope = (
  lineNumbersByPath: ReadonlyMap<UnitRelativePath, readonly number[]>,
  wholePaths: readonly UnitRelativePath[],
) => ({
  kind: MutationScopeKind.Change,
  lineNumbersByPath,
  wholePaths: new Set(wholePaths),
});

const mutatedPaths = new Set([
  orderPath,
  pricePath,
  shopPath,
  viewPath,
  UnitRelativePath.create('src/new.ts'),
]);

const orderSpecProvedPaths = [
  orderFixturesPath,
  orderPath,
  pricePath,
  viewPath,
];

describe('createFindMutationScope', () => {
  it.each([
    {
      condition: 'the repository shows no base to measure the change from',
      fileChanges: undefined,
    },
    {
      condition: 'a spec changed and the settings of the specs fail',
      fileChanges: [
        createChange(
          orderSpecPath,
          FileChangeKind.Modified,
          [
            1,
          ],
        ),
      ],
    },
  ])('should mutate the whole unit when $condition', ({ fileChanges }) => {
    // Arrange
    const findMutationScope = createFindMutationScope({
      changeReader: createChangeReaderFake(fileChanges),
      importGraph,
      specFinder: failingSpecFinder,
    });

    // Act
    const scope = findMutationScope(mutatedPaths);

    // Assert
    expect(scope).toStrictEqual({
      kind: MutationScopeKind.Whole,
    });
  });

  it.each([
    {
      condition: 'the change edits, adds and removes code, and edits a file of another unit',
      fileChanges: [
        createChange('../model/package.json', FileChangeKind.Modified),
        createChange('src/new.ts', FileChangeKind.Added),
        createChange('src/old.ts', FileChangeKind.Deleted),
        createChange(
          orderPath,
          FileChangeKind.Modified,
          [
            3,
            8,
          ],
        ),
      ],
      scope: createChangeScope(
        new Map([
          [
            orderPath,
            [
              3,
              8,
            ],
          ],
        ]),
        [
          UnitRelativePath.create('src/new.ts'),
        ],
      ),
      specFinder: failingSpecFinder,
    },
    {
      condition: 'the change edits a file Stryker does not mutate and no spec imports',
      fileChanges: [
        createChange(
          'README.md',
          FileChangeKind.Modified,
          [
            2,
          ],
        ),
      ],
      scope: createChangeScope(
        new Map([
          [
            UnitRelativePath.create('README.md'),
            [
              2,
            ],
          ],
        ]),
        [],
      ),
      specFinder,
    },
    {
      condition: 'the change edits a spec',
      fileChanges: [
        createChange(
          orderSpecPath,
          FileChangeKind.Modified,
          [
            1,
          ],
        ),
      ],
      scope: createChangeScope(
        new Map([
          [
            orderSpecPath,
            [
              1,
            ],
          ],
        ]),
        orderSpecProvedPaths,
      ),
      specFinder,
    },
    {
      condition: 'the change adds a spec',
      fileChanges: [
        createChange(orderSpecPath, FileChangeKind.Added),
      ],
      scope: createChangeScope(new Map(), [
        orderSpecPath,
        ...orderSpecProvedPaths,
      ]),
      specFinder,
    },
    {
      condition: 'the change edits a file of the tests a spec imports',
      fileChanges: [
        createChange(orderFixturesPath, FileChangeKind.Modified),
      ],
      scope: createChangeScope(
        new Map([
          [
            orderFixturesPath,
            [],
          ],
        ]),
        orderSpecProvedPaths,
      ),
      specFinder,
    },
  ])('should mutate only what the change touches when $condition', (input) => {
    // Arrange
    const findMutationScope = createFindMutationScope({
      changeReader: createChangeReaderFake(input.fileChanges),
      importGraph,
      specFinder: input.specFinder,
    });

    // Act
    const scope = findMutationScope(mutatedPaths);

    // Assert
    expect(scope).toStrictEqual(input.scope);
  });

  it('should fail with the defect of the specs when reading them fails otherwise', async () => {
    // Arrange
    const defect = new DefectError('Reading the specs failed', {
      cause: new Error('disk'),
    });
    const findMutationScope = createFindMutationScope({
      changeReader: createChangeReaderFake([
        createChange(
          orderSpecPath,
          FileChangeKind.Modified,
          [
            1,
          ],
        ),
      ]),
      importGraph,
      specFinder: createSpecFinderFake(defect),
    });

    // Act
    const failure = await catchFailure({
      call: () => findMutationScope(mutatedPaths),
      kind: DefectError,
    });

    // Assert
    expect(failure).toBe(defect);
  });
});
