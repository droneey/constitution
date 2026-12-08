import type { UnitRelativePath } from '../../../domain/unit-specs/value-objects';
import type { SpecFinderPort } from '../spec-finder.port.ts';

const createSpecFinderFake = (answer: readonly UnitRelativePath[] | Error): SpecFinderPort => ({
  findSpecPaths: () => {
    if (answer instanceof Error) {
      throw answer;
    }

    return answer;
  },
});

export { createSpecFinderFake };
