import { Command } from 'commander';

import type { PresetsWrite, WriteInput } from '../../../../application/use-cases';
import { OutcomeStatus, parsePresetsInput, readFlag } from '../../../../application/use-cases';
import type { Report } from '../../../renderers';
import { PresetsReport } from '../../../renderers';
import type { PresetsCommandContext, PresetsUseCase } from '../../../types';
import {
  WRITE_ANYWAY,
  WRITE_FORCE_OPTION,
  WRITE_JSON_OPTION,
  WRITE_PROJECT_OPTION,
  WRITE_SUMMARY,
  writeDescription,
} from './write-presets.messages';

interface WriteCommandContext extends PresetsCommandContext {
  // Why: set only while the standard input is a terminal,
  // so a run in a pipe or in CI is never asked.
  readonly ask: ((question: string) => Promise<string>) | undefined;
  readonly writePresets: PresetsUseCase<PresetsWrite, WriteInput>;
}

const YES = /^y(?:es)?$/i;

const runWrite = async (context: WriteCommandContext, input: WriteInput): Promise<Report> => {
  const written = context.writePresets(input);

  if (written.status !== OutcomeStatus.Done) {
    return PresetsReport.writeFailure(written.failure, input.project, context.themes);
  }

  const { held } = written.value;

  if (held.length === 0 || context.ask === undefined) {
    return PresetsReport.writeWrite(written.value, context.themes);
  }

  PresetsReport.printErrors(context, PresetsReport.listHeld(context.themes.error, held));

  const answer = await context.ask(WRITE_ANYWAY);

  return YES.test(answer.trim())
    ? runWrite(context, {
        ...input,
        confirmed: [
          ...input.confirmed,
          ...held,
        ],
      })
    : PresetsReport.writeDeclined(written.value, context.themes);
};

const createWritePresetsCommand = (context: WriteCommandContext): Command =>
  new Command('write')
    .summary(WRITE_SUMMARY)
    .description(writeDescription)
    .option('--project <dir>', WRITE_PROJECT_OPTION)
    .option('--force', WRITE_FORCE_OPTION)
    .option('--json', WRITE_JSON_OPTION)
    .action(async (_options: unknown, command: Command): Promise<void> => {
      const options: unknown = command.opts();
      const report = await runWrite(context, {
        ...parsePresetsInput({
          cwd: context.cwd,
          options,
        }),
        confirmed: [],
        isForced: readFlag(options, 'force'),
      });

      PresetsReport.print(context, report, readFlag(options, 'json'));
    });

export type { WriteCommandContext };
export { createWritePresetsCommand };
