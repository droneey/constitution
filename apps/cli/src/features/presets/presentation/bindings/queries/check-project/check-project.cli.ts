import { Command } from 'commander';

import type {
  BooksCheck,
  Outcome,
  PresetsCheck,
  PresetsInput,
} from '../../../../application/use-cases';
import { PresetsReport } from '../../../renderers';
import type { PresetsCommandContext, PresetsUseCase } from '../../../types';
import { readCommandOptions } from '../../shared/command-options';
import {
  CHECK_JSON_OPTION,
  CHECK_PROJECT_OPTION,
  CHECK_SUMMARY,
  checkDescription,
} from './check-project.messages';

interface CheckCommandContext extends PresetsCommandContext {
  readonly checkBooks: (input: PresetsInput) => Promise<Outcome<BooksCheck>>;
  readonly checkPresets: PresetsUseCase<PresetsCheck>;
}

const createCheckProjectCommand = (context: CheckCommandContext): Command =>
  new Command('check')
    .summary(CHECK_SUMMARY)
    .description(checkDescription)
    .option('--project <dir>', CHECK_PROJECT_OPTION)
    .option('--json', CHECK_JSON_OPTION)
    .action(async (_options: unknown, command: Command): Promise<void> => {
      const { input, isJson } = readCommandOptions(context, command);

      PresetsReport.print(
        context,
        PresetsReport.writeProjectCheck(
          {
            books: await context.checkBooks(input),
            presets: context.checkPresets(input),
          },
          input.project,
          context.themes,
        ),
        isJson,
      );
    });

export type { CheckCommandContext };
export { createCheckProjectCommand };
