import { UnitRelativePath } from '../../../domain/unit-specs/value-objects';
import type { ImportGraphPort } from '../import-graph.port.ts';

const createImportGraphFake = (
  importsByPath: Readonly<Record<string, readonly string[]>>,
): ImportGraphPort => ({
  listImportedPaths: (filePath) => (importsByPath[filePath] ?? []).map(UnitRelativePath.create),
});

export { createImportGraphFake };
