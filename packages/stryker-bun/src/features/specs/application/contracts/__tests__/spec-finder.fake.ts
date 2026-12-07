import type { UnitRelativePath } from '../../../domain/unit-specs/value-objects';
import { SpecSettingsError } from '../../errors';
import type { SpecFinderPort } from '../spec-finder.port.ts';

const createSpecFinderFake = (
  answer: readonly UnitRelativePath[] | SpecSettingsError,
): SpecFinderPort => ({
  findSpecPaths: () => {
    if (answer instanceof SpecSettingsError) {
      throw answer;
    }

    return answer;
  },
});

export { createSpecFinderFake };
