import type { Command } from 'commander';

import type { PresetsInput } from '../../../../application/use-cases';
import { parsePresetsInput } from '../../../../application/use-cases';
import type { PresetsCommandContext } from '../../../types';

interface CommandOptions {
  readonly input: PresetsInput;
  readonly isForced: boolean;
  readonly isJson: boolean;
}

// Why: commander sets a flag given on the command line to `true`, and leaves one left out unset.
const readFlag = (options: unknown, name: string): boolean =>
  Reflect.get(new Object(options), name) === true;

const readCommandOptions = (
  { cwd }: Pick<PresetsCommandContext, 'cwd'>,
  command: Command,
): CommandOptions => {
  const options: unknown = command.opts();

  return {
    input: parsePresetsInput({
      cwd,
      options,
    }),
    isForced: readFlag(options, 'force'),
    isJson: readFlag(options, 'json'),
  };
};

export { readCommandOptions };
