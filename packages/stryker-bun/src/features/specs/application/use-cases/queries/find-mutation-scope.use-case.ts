import { basename, join, matchesGlob } from 'node:path';

import type { MutationScope } from '../../../domain/mutation-scope/value-objects';
import { MutationScopeKind } from '../../../domain/mutation-scope/value-objects';
import { UnitRelativePath, UnitSpecs } from '../../../domain/unit-specs/value-objects';
import type {
  ChangeReaderPort,
  FileChange,
  ImportGraphPort,
  SpecFinderPort,
} from '../../contracts';
import { FileChangeKind } from '../../contracts';
import { SpecSettingsError } from '../../errors';
import { createFindUnitSpecs } from './find-unit-specs.use-case.ts';

interface FindMutationScopeDependencies {
  readonly changeReader: ChangeReaderPort;
  readonly importGraph: ImportGraphPort;
  // Why: the folder of the package that holds this runner, to the unit's; empty in that package.
  readonly runnerFolderPath: string;
  readonly specFinder: SpecFinderPort;
}

type FindMutationScopeUseCase = () => MutationScope;

type UnitFileChange = FileChange & {
  readonly filePath: UnitRelativePath;
};

// Why: each of them sets how Stryker runs the specs, how Bun loads and tests the code, or which
// dependencies are installed, so a change to one can change the result of every mutant.
const UNIT_SETTINGS_GLOBS = [
  'stryker.config.json',
  'mise.lock',
  '.droneey/constitution/presets.gen/{bun-test,stryker,stryker-bun,tsc}/**',
] as const;

// Why: settings the unit and the folders above it, up to the workspace's root, each may hold: the
// root pins Bun and holds the lockfile and the catalog of every unit.
const SHARED_SETTINGS_GLOBS = [
  'bun.lock',
  'package.json',
  'mise.toml',
  'bunfig*.toml',
  'tsconfig*.json',
] as const;

const PARENT_FOLDER_NAME = '..';

const surfaceNames: ReadonlySet<string> = new Set([
  'index.ts',
  'index.tsx',
]);

const checkIsSpecNamed = (filePath: string): boolean => basename(filePath).includes('.test.');

const checkIsTestFile = (filePath: string): boolean =>
  checkIsSpecNamed(filePath) || filePath.split('/').includes('__tests__');

const checkIsSharedSetting = (filePath: string): boolean =>
  filePath
    .split('/')
    .slice(0, -1)
    .every((name) => name === PARENT_FOLDER_NAME) &&
  SHARED_SETTINGS_GLOBS.some((glob) => matchesGlob(basename(filePath), glob));

const createChecksEverything =
  (runnerFolderPath: string) =>
  (filePath: string): boolean =>
    UNIT_SETTINGS_GLOBS.some((glob) => matchesGlob(filePath, glob)) ||
    checkIsSharedSetting(filePath) ||
    (runnerFolderPath !== '' &&
      filePath.startsWith(`${join(runnerFolderPath, 'src')}/`) &&
      !checkIsTestFile(filePath));

// Why: a spec reaches the code it proves through surfaces, which only re-export, so the files past
// them are the ones it proves.
const listProvedPaths = (
  importGraph: ImportGraphPort,
  specPath: UnitRelativePath,
): readonly UnitRelativePath[] => {
  const provedPaths: UnitRelativePath[] = [];
  const seenPaths = new Set<UnitRelativePath>();
  let layer = importGraph.listImportedPaths(specPath);

  while (layer.length > 0) {
    const next: UnitRelativePath[] = [];

    for (const filePath of layer.filter((path) => !seenPaths.has(path))) {
      seenPaths.add(filePath);

      if (surfaceNames.has(basename(filePath))) {
        next.push(...importGraph.listImportedPaths(filePath));
      } else {
        provedPaths.push(filePath);
      }
    }

    layer = next;
  }

  return provedPaths;
};

const findUnitSpecsOrNone = (findUnitSpecs: () => UnitSpecs): UnitSpecs | undefined => {
  try {
    return findUnitSpecs();
  } catch (error) {
    // Why: the runner fails on the same settings with a message a person reads.
    if (!(error instanceof SpecSettingsError)) {
      throw error;
    }

    return undefined;
  }
};

// Why: a changed spec, or a changed file of the tests that specs import, weakens or strengthens the
// specs, so the files they prove run whole; undefined when the change may reach every spec, as a
// removed spec or a changed file of the tests no spec imports, such as a preload, does.
const listSpecProvedPaths = (
  dependencies: FindMutationScopeDependencies,
  testChanges: readonly UnitFileChange[],
): readonly UnitRelativePath[] | undefined => {
  const unitSpecs = findUnitSpecsOrNone(createFindUnitSpecs(dependencies));

  if (unitSpecs === undefined) {
    return undefined;
  }

  const specPaths = new Set(unitSpecs.specPaths);
  const checkReachesEverySpec = ({ filePath, kind }: UnitFileChange): boolean =>
    kind === FileChangeKind.Deleted
      ? checkIsSpecNamed(filePath)
      : !checkIsSpecNamed(filePath) && UnitSpecs.selectSpecPaths(unitSpecs, filePath).length === 0;

  if (testChanges.some(checkReachesEverySpec)) {
    return undefined;
  }

  return [
    ...new Set(
      testChanges.flatMap(({ filePath }) =>
        specPaths.has(filePath)
          ? [
              filePath,
            ]
          : UnitSpecs.selectSpecPaths(unitSpecs, filePath),
      ),
    ),
  ].flatMap((specPath) => listProvedPaths(dependencies.importGraph, specPath));
};

const createFindMutationScope =
  (dependencies: FindMutationScopeDependencies): FindMutationScopeUseCase =>
  (): MutationScope => {
    const fileChanges = dependencies.changeReader.readFileChanges();
    const checksEverything = createChecksEverything(dependencies.runnerFolderPath);

    if (
      fileChanges === undefined ||
      fileChanges.some(({ filePath }) => checksEverything(filePath))
    ) {
      return {
        kind: MutationScopeKind.Whole,
      };
    }

    const unitChanges = fileChanges.flatMap((change): readonly UnitFileChange[] =>
      UnitRelativePath.checkIs(change.filePath)
        ? [
            {
              ...change,
              filePath: change.filePath,
            },
          ]
        : [],
    );
    const testChanges = unitChanges.filter(({ filePath }) => checkIsTestFile(filePath));
    const provedPaths =
      testChanges.length === 0 ? [] : listSpecProvedPaths(dependencies, testChanges);

    if (provedPaths === undefined) {
      return {
        kind: MutationScopeKind.Whole,
      };
    }

    const codeChanges = unitChanges.filter(({ filePath }) => !checkIsTestFile(filePath));

    return {
      kind: MutationScopeKind.Change,
      lineNumbersByPath: new Map(
        codeChanges
          .filter(({ kind }) => kind === FileChangeKind.Modified)
          .map(({ filePath, lineNumbers }) => [
            filePath,
            lineNumbers,
          ]),
      ),
      wholePaths: new Set([
        ...codeChanges
          .filter(({ kind }) => kind === FileChangeKind.Added)
          .map(({ filePath }) => filePath),
        ...provedPaths,
      ]),
    };
  };

export type { FindMutationScopeUseCase };
export { createFindMutationScope };
