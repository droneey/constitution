import type { InputProblem } from '@droneey/constitution-model';

import type { Refusal } from './refusal.value-object';

enum FailureKind {
  InputRefused = 'input-refused',
  NoProject = 'no-project',
  NoRepository = 'no-repository',
  Refused = 'refused',
}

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
  createRefused: (refusal: Refusal): Failure => ({
    kind: FailureKind.Refused,
    refusal,
  }),
};

export { Failure, FailureKind };
