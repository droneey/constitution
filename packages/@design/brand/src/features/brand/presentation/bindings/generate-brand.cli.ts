import { UnreadableBrandError } from '../../application/errors';
import { MalformedBrandError } from '../../domain/brand/errors';
import { ExitCode } from '../constants';
import {
  formatDefect,
  formatMalformedFailure,
  formatUnreadableFailure,
  formatUsageFailure,
  HELP,
} from './generate-brand.messages';

interface BrandProgramInput {
  readonly generateBrand: () => Promise<void>;
  readonly write: (text: string) => void;
  readonly writeError: (text: string) => void;
}

interface BrandProgram {
  readonly run: (argv: readonly string[]) => Promise<ExitCode>;
}

const COMMAND = 'generate';
const helpFlags: ReadonlySet<string> = new Set([
  '-h',
  '--help',
]);

const checkAsksForHelp = (argv: readonly string[]): boolean =>
  (argv.length === 1 && helpFlags.has(String(argv[0]))) ||
  (argv.length === 2 && argv[0] === COMMAND && helpFlags.has(String(argv[1])));

const answerFailure = (error: unknown, writeError: (text: string) => void): ExitCode => {
  if (error instanceof UnreadableBrandError) {
    writeError(formatUnreadableFailure(error.path));

    return ExitCode.Failure;
  }

  if (error instanceof MalformedBrandError) {
    writeError(formatMalformedFailure(error.paths));

    return ExitCode.Failure;
  }

  writeError(formatDefect(error instanceof Error ? error.name : typeof error));

  return ExitCode.Defect;
};

const createGenerateBrandProgram = ({
  generateBrand,
  write,
  writeError,
}: BrandProgramInput): BrandProgram => ({
  run: async (argv) => {
    if (checkAsksForHelp(argv)) {
      write(HELP);

      return ExitCode.Success;
    }

    if (argv.length !== 1 || argv[0] !== COMMAND) {
      const [first, second] = argv;

      writeError(formatUsageFailure(first === COMMAND ? second : first));

      return ExitCode.Usage;
    }

    try {
      await generateBrand();

      return ExitCode.Success;
    } catch (error) {
      return answerFailure(error, writeError);
    }
  },
});

export type { BrandProgram, BrandProgramInput };
export { createGenerateBrandProgram };
