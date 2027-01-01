import type { InputProblem } from '@droneey/constitution-model';

import type { Refusal } from '../../../../domain/shared/value-objects';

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

export type { Failure };
export { FailureKind };
