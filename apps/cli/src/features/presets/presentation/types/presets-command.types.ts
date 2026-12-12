import type { Theme } from '@droneey/design-cli';

import type { Outcome, PresetsInput } from '../../application/use-cases';
import type { ExitCode } from '../constants';

// Why: the standard output may be a pipe while the standard error is a terminal,
// so each is drawn with its own theme.
interface ReportThemes {
  readonly error: Theme;
  readonly output: Theme;
}

interface PresetsCommandContext {
  readonly cwd: string;
  readonly exit: (code: ExitCode) => void;
  readonly themes: ReportThemes;
  readonly write: (text: string) => void;
  readonly writeError: (text: string) => void;
}

type PresetsUseCase<TValue, TInput = PresetsInput> = (input: TInput) => Outcome<TValue>;

export type { PresetsCommandContext, PresetsUseCase, ReportThemes };
