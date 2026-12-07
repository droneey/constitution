import type { UnitRelativePath } from '../../domain/unit-specs/value-objects';

interface SpecFinderPort {
  /**
   * @throws {SpecSettingsError} when the unit's settings of its specs are missing or not of the
   * shape their runner reads
   */
  readonly findSpecPaths: () => readonly UnitRelativePath[];
}

export type { SpecFinderPort };
