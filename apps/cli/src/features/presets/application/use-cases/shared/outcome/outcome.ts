import { FileTooLargeError } from '../../../../domain/generation/errors';
import { Refusal, RefusalCode } from '../../../../domain/shared/value-objects';
import type { Failure } from './failure';
import { FailureKind } from './failure';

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

// Why: a reading of files stops at the first one over its bound, wherever it is read,
// so the bound's error becomes a refusal once, around the whole reading.
const catchLargeFile = <TValue>(
  read: () => TValue,
  refuse: (refusal: Refusal) => TValue,
): TValue => {
  try {
    return read();
  } catch (error) {
    if (error instanceof FileTooLargeError) {
      return refuse(
        Refusal.create(RefusalCode.FileTooLarge, [
          error.path,
        ]),
      );
    }

    throw error;
  }
};

const refuseLargeFiles = <TValue>(run: () => Outcome<TValue>): Outcome<TValue> =>
  catchLargeFile(run, Outcome.createRefused);

const Outcome = {
  createDone: <TValue>(done: TValue): Outcome<TValue> => ({
    status: OutcomeStatus.Done,
    value: done,
  }),
  createFailed: <TValue>(failure: Failure): Outcome<TValue> => ({
    failure,
    status: OutcomeStatus.Failed,
  }),
  createRefused: (refusal: Refusal): Outcome<never> =>
    Outcome.createFailed({
      kind: FailureKind.Refused,
      refusal,
    }),
  refuseLargeFiles,
};

export { catchLargeFile, Outcome, OutcomeStatus };
