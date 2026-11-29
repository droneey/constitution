import type { InputProblem } from '@droneey/constitution-model';

import type { Refusal } from './refusal.value-object';

/** Why a write or a check could not run, each member's value its name. */
enum FailureKind {
  InputRefused = 'input-refused',
  NoProject = 'no-project',
  NoRepository = 'no-repository',
  Refused = 'refused',
}

/**
 * An expected failure: the folder is not in a git repository, holds no root `constitution.yaml`, gives the model input
 * it refuses, or the project is refused; anything else is a defect.
 */
type Failure =
  | {
      readonly kind: FailureKind.InputRefused;
      readonly problems: readonly InputProblem[];
    }
  | {
      readonly kind: FailureKind.NoProject;
    }
  | {
      readonly kind: FailureKind.NoRepository;
    }
  | {
      readonly kind: FailureKind.Refused;
      readonly refusal: Refusal;
    };

const Failure = {
  refused: (refusal: Refusal): Failure => ({
    kind: FailureKind.Refused,
    refusal,
  }),
};

export { Failure, FailureKind };
