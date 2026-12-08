import { basename } from 'node:path';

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
  readonly specFinder: SpecFinderPort;
}

// Why: the files Stryker mutates, as its settings choose them; a changed file it does not mutate is
// one of the tests, or no file the specs import.
type FindMutationScopeUseCase = (mutatedPaths: ReadonlySet<UnitRelativePath>) => MutationScope;

type UnitFileChange = FileChange & {
  readonly filePath: UnitRelativePath;
};

const surfaceNames: ReadonlySet<string> = new Set([
  'index.ts',
  'index.tsx',
]);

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
// specs, so the files they prove run whole; undefined when the specs cannot be read.
const listSpecProvedPaths = (
  dependencies: FindMutationScopeDependencies,
  testChanges: readonly UnitFileChange[],
): readonly UnitRelativePath[] | undefined => {
  const unitSpecs = findUnitSpecsOrNone(createFindUnitSpecs(dependencies));

  if (unitSpecs === undefined) {
    return undefined;
  }

  const specPaths = new Set(unitSpecs.specPaths);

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
  (mutatedPaths): MutationScope => {
    const fileChanges = dependencies.changeReader.readFileChanges();

    if (fileChanges === undefined) {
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
    // Why: a removed file is imported by no spec left, and the specs that imported it changed too.
    const testChanges = unitChanges.filter(
      ({ filePath, kind }) => kind !== FileChangeKind.Deleted && !mutatedPaths.has(filePath),
    );
    const provedPaths =
      testChanges.length === 0 ? [] : listSpecProvedPaths(dependencies, testChanges);

    if (provedPaths === undefined) {
      return {
        kind: MutationScopeKind.Whole,
      };
    }

    return {
      kind: MutationScopeKind.Change,
      lineNumbersByPath: new Map(
        unitChanges
          .filter(({ kind }) => kind === FileChangeKind.Modified)
          .map(({ filePath, lineNumbers }) => [
            filePath,
            lineNumbers,
          ]),
      ),
      wholePaths: new Set([
        ...unitChanges
          .filter(({ kind }) => kind === FileChangeKind.Added)
          .map(({ filePath }) => filePath),
        ...provedPaths,
      ]),
    };
  };

export type { FindMutationScopeUseCase };
export { createFindMutationScope };
