import type { CallContext, Outcome } from '../../application/use-cases';
import type { ExitCode } from '../utils';

/** What a presets command is handed by the root: the working folder, the writers, and the exit it sets. */
interface PresetsCommandContext {
  readonly cwd: string;
  readonly exit: (code: ExitCode) => void;
  readonly write: (text: string) => void;
  readonly writeError: (text: string) => void;
}

/** A use case a presets command runs, by the call context the command hands it. */
type PresetsUseCase<TValue> = (context: CallContext) => Outcome<TValue>;

export type { PresetsCommandContext, PresetsUseCase };
