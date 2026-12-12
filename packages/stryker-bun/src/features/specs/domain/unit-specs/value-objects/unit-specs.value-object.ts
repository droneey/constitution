import type { UnitRelativePath } from './unit-relative-path.value-object.ts';

type ImportEdges = ReadonlyMap<UnitRelativePath, readonly UnitRelativePath[]>;

interface UnitSpecs {
  // Why: each file the specs reach, with the files that import it directly.
  readonly importersByPath: ImportEdges;
  readonly specPaths: readonly UnitRelativePath[];
}

interface UnitSpecsInput {
  // Why: each file the specs reach, with the files it imports directly.
  readonly edges: ImportEdges;
  readonly specPaths: readonly UnitRelativePath[];
}

interface ReachingSpec {
  readonly depth: number;
  readonly specPath: UnitRelativePath;
}

const create = (input: UnitSpecsInput): UnitSpecs => {
  const importersByPath = new Map<UnitRelativePath, UnitRelativePath[]>();

  for (const [importerPath, importedPaths] of input.edges) {
    for (const importedPath of importedPaths) {
      const importerPaths = importersByPath.get(importedPath);

      if (importerPaths === undefined) {
        importersByPath.set(importedPath, [
          importerPath,
        ]);
      } else {
        importerPaths.push(importerPath);
      }
    }
  }

  return {
    importersByPath,
    specPaths: input.specPaths,
  };
};

const measureImporterDepths = (
  unitSpecs: UnitSpecs,
  filePath: UnitRelativePath,
): ReadonlyMap<UnitRelativePath, number> => {
  const depths = new Map<UnitRelativePath, number>();
  let layer: readonly UnitRelativePath[] = [
    filePath,
  ];

  for (let depth = 1; layer.length > 0; depth += 1) {
    const next: UnitRelativePath[] = [];

    for (const importerPath of layer.flatMap(
      // Stryker disable next-line ArrayDeclaration: a name put in place of no importer is no spec, so the specs chosen stay the same
      (path) => unitSpecs.importersByPath.get(path) ?? [],
    )) {
      if (!depths.has(importerPath)) {
        depths.set(importerPath, depth);
        next.push(importerPath);
      }
    }

    layer = next;
  }

  return depths;
};

// Why: no file named means every spec of the unit;
// otherwise the specs whose imports reach the file,
// or the covering specs when they are named, the nearest first,
// since a spec that imports a file directly kills its mutants soonest;
// a covering spec the imports do not show to reach it runs last.
const selectSpecPaths = (
  unitSpecs: UnitSpecs,
  filePath?: UnitRelativePath,
  coveringSpecPaths?: readonly UnitRelativePath[],
): readonly UnitRelativePath[] => {
  if (filePath === undefined) {
    return unitSpecs.specPaths;
  }

  const depths = measureImporterDepths(unitSpecs, filePath);

  if (coveringSpecPaths !== undefined) {
    return coveringSpecPaths.toSorted(
      (left, right) =>
        (depths.get(left) ?? Number.POSITIVE_INFINITY) -
        (depths.get(right) ?? Number.POSITIVE_INFINITY),
    );
  }

  return unitSpecs.specPaths
    .flatMap((specPath): readonly ReachingSpec[] => {
      const depth = depths.get(specPath);

      return depth === undefined
        ? []
        : [
            {
              depth,
              specPath,
            },
          ];
    })
    .toSorted((left, right) => left.depth - right.depth)
    .map(({ specPath }) => specPath);
};

const UnitSpecs = {
  create,
  selectSpecPaths,
};

export type { ImportEdges };
export { UnitSpecs };
