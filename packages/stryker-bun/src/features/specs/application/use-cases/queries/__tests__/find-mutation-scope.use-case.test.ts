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
    ...[
      'stryker.config.json',
      'bunfig.mutation.toml',
      'package.json',
      'bun.lock',
      'mise.toml',
      'mise.lock',
      'tsconfig.json',
      '.droneey/constitution/presets.gen/bun-test/test-runs-in-a-sandbox.ts',
      '../../bun.lock',
      '../../package.json',
      '../../mise.toml',
      '../../bunfig.toml',
      '../../tsconfig.base.json',
      '../stryker-bun/src/root/index.ts',
    ].map((filePath) => ({
      condition: `the change edits ${filePath} beside code`,
      fileChanges: [
        createChange(
          orderPath,
          FileChangeKind.Modified,
          [
            1,
          ],
        ),
        createChange(
          filePath,
          FileChangeKind.Modified,
          [
            1,
          ],
        ),
      ],
    })),
    {
      condition: 'the change removes a spec',
      fileChanges: [
        createChange('src/__tests__/gone.test.ts', FileChangeKind.Deleted),
      ],
    },
    {
      condition: 'the change edits a spec and a file of the tests no spec imports',
      fileChanges: [
        createChange(
          orderSpecPath,
          FileChangeKind.Modified,
          [
            1,
          ],
        ),
        createChange(
          'src/__tests__/preload.fixtures.ts',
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
      runnerFolderPath: '../stryker-bun',
      specFinder,
    });

    // Act
    const scope = findMutationScope();

    // Assert
    expect(scope).toStrictEqual({
      kind: MutationScopeKind.Whole,
    });
  });

  it('should mutate the whole unit when a spec changed and the settings of the specs fail', () => {
    // Arrange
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
      runnerFolderPath: '',
      specFinder: failingSpecFinder,
    });

    // Act
    const scope = findMutationScope();

    // Assert
    expect(scope).toStrictEqual({
      kind: MutationScopeKind.Whole,
    });
  });

  it.each([
    {
      condition:
        'the change edits, adds and removes code, and edits a file of another unit and a generated setting of another tool',
      fileChanges: [
        createChange('../model/package.json', FileChangeKind.Modified),
        createChange(
          '.droneey/constitution/presets.gen/biome/biome.jsonc',
          FileChangeKind.Modified,
        ),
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
            UnitRelativePath.create('.droneey/constitution/presets.gen/biome/biome.jsonc'),
            [],
          ],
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
      runnerFolderPath: '',
      specFinder: failingSpecFinder,
    },
    {
      condition: "the change edits files of the runner's package that are not its code",
      fileChanges: [
        createChange('../stryker-bun/README.md', FileChangeKind.Modified),
        createChange('../stryker-bun/src/__tests__/sandbox.fixtures.ts', FileChangeKind.Modified),
      ],
      runnerFolderPath: '../stryker-bun',
      scope: createChangeScope(new Map(), []),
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
      runnerFolderPath: '',
      scope: createChangeScope(new Map(), orderSpecProvedPaths),
      specFinder,
    },
    {
      condition: 'the change adds a spec',
      fileChanges: [
        createChange(orderSpecPath, FileChangeKind.Added),
      ],
      runnerFolderPath: '',
      scope: createChangeScope(new Map(), orderSpecProvedPaths),
      specFinder,
    },
    {
      condition: 'the change edits a file of the tests a spec imports',
      fileChanges: [
        createChange(
          orderFixturesPath,
          FileChangeKind.Modified,
          [
            1,
          ],
        ),
      ],
      runnerFolderPath: '',
      scope: createChangeScope(new Map(), orderSpecProvedPaths),
      specFinder,
    },
    {
      condition:
        'the change removes a file of the tests, and edits a spec the mutation run leaves out',
      fileChanges: [
        createChange('src/__tests__/gone.fixtures.ts', FileChangeKind.Deleted),
        createChange(
          'tests/acceptance/run.test.ts',
          FileChangeKind.Modified,
          [
            1,
          ],
        ),
      ],
      runnerFolderPath: '',
      scope: createChangeScope(new Map(), []),
      specFinder,
    },
  ])('should mutate only what the change touches when $condition', (input) => {
    // Arrange
    const findMutationScope = createFindMutationScope({
      changeReader: createChangeReaderFake(input.fileChanges),
      importGraph,
      runnerFolderPath: input.runnerFolderPath,
      specFinder: input.specFinder,
    });

    // Act
    const scope = findMutationScope();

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
      runnerFolderPath: '',
      specFinder: createSpecFinderFake(defect),
    });

    // Act
    const failure = await catchFailure({
      call: findMutationScope,
      kind: DefectError,
    });

    // Assert
    expect(failure).toBe(defect);
  });
});
