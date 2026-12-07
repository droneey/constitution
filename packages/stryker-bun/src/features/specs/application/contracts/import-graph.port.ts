import type { UnitRelativePath } from '../../domain/unit-specs/value-objects';

interface ImportGraphPort {
  readonly listImportedPaths: (filePath: UnitRelativePath) => readonly UnitRelativePath[];
}

export type { ImportGraphPort };
