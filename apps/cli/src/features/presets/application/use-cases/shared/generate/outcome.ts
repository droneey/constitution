import type { Failure } from '../../../../domain/generation/value-objects';

/** A step's value, or the expected failure that stops the use case. */
type Outcome<TValue> =
  | {
      readonly failure: Failure;
      readonly isDone: false;
    }
  | {
      readonly isDone: true;
      readonly value: TValue;
    };

/** What a use case is handed by its caller: the project's folder. */
interface CallContext {
  readonly project: string;
}

const Outcome = {
  done: <TValue>(done: TValue): Outcome<TValue> => ({
    isDone: true,
    value: done,
  }),
  failed: <TValue>(failure: Failure): Outcome<TValue> => ({
    failure,
    isDone: false,
  }),
};

export type { CallContext };
export { Outcome };
