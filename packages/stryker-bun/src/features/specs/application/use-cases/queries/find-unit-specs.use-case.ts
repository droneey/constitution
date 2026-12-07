import type { ImportEdges, UnitRelativePath } from '../../../domain/unit-specs/value-objects';
import { UnitSpecs } from '../../../domain/unit-specs/value-objects';
import type { ImportGraphPort, SpecFinderPort } from '../../contracts';

interface FindUnitSpecsPorts {
  readonly importGraph: ImportGraphPort;
  readonly specFinder: SpecFinderPort;
}

/**
 * @throws {SpecSettingsError} when the unit's settings of its specs are missing or not of the
 * shape their runner reads
 */
type FindUnitSpecsUseCase = () => UnitSpecs;

const collectImportEdges = (
  importGraph: ImportGraphPort,
  specPaths: readonly UnitRelativePath[],
): ImportEdges => {
  const edges = new Map<UnitRelativePath, readonly UnitRelativePath[]>();
  let layer = specPaths;

  while (layer.length > 0) {
    const next: UnitRelativePath[] = [];

    for (const filePath of layer) {
      if (!edges.has(filePath)) {
        const importedPaths = importGraph.listImportedPaths(filePath);

        edges.set(filePath, importedPaths);
        next.push(...importedPaths);
      }
    }

    layer = next;
  }

  return edges;
};

const createFindUnitSpecs =
  (ports: FindUnitSpecsPorts): FindUnitSpecsUseCase =>
  (): UnitSpecs => {
    const specPaths = ports.specFinder.findSpecPaths();

    return UnitSpecs.create({
      edges: collectImportEdges(ports.importGraph, specPaths),
      specPaths,
    });
  };

export type { FindUnitSpecsUseCase };
export { createFindUnitSpecs };
