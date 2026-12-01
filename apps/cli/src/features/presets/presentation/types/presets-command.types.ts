import type { Outcome, PresetsInput } from '../../application/use-cases';
import type { ExitCode } from '../constants';

interface PresetsCommandContext {
  readonly cwd: string;
  readonly exit: (code: ExitCode) => void;
  readonly write: (text: string) => void;
  readonly writeError: (text: string) => void;
}

type PresetsUseCase<TValue, TInput = PresetsInput> = (input: TInput) => Outcome<TValue>;

export type { PresetsCommandContext, PresetsUseCase };
