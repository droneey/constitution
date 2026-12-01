import type { Failure } from '../../../../domain/generation/value-objects';

enum OutcomeStatus {
  Done = 'done',
  Failed = 'failed',
}

type Outcome<TValue> =
  | {
      readonly failure: Failure;
      readonly status: OutcomeStatus.Failed;
    }
  | {
      readonly status: OutcomeStatus.Done;
      readonly value: TValue;
    };

const Outcome = {
  createDone: <TValue>(done: TValue): Outcome<TValue> => ({
    status: OutcomeStatus.Done,
    value: done,
  }),
  createFailed: <TValue>(failure: Failure): Outcome<TValue> => ({
    failure,
    status: OutcomeStatus.Failed,
  }),
};

export { Outcome, OutcomeStatus };
