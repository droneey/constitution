import { Command } from 'commander';

import type { PresetsCheck } from '../../../../application/use-cases';
import { OutcomeStatus, parsePresetsInput, readFlag } from '../../../../application/use-cases';
import { PresetsReport } from '../../../renderers';
import type { PresetsCommandContext, PresetsUseCase } from '../../../types';
import {
  CHECK_JSON_OPTION,
  CHECK_PROJECT_OPTION,
  CHECK_SUMMARY,
  checkDescription,
} from './check-presets.messages';

interface CheckCommandContext extends PresetsCommandContext {
  readonly checkPresets: PresetsUseCase<PresetsCheck>;
}

const createCheckPresetsCommand = (context: CheckCommandContext): Command =>
  new Command('check')
    .summary(CHECK_SUMMARY)
    .description(checkDescription)
    .option('--project <dir>', CHECK_PROJECT_OPTION)
    .option('--json', CHECK_JSON_OPTION)
    .action((_options: unknown, command: Command): void => {
      const options: unknown = command.opts();
      const input = parsePresetsInput({
        cwd: context.cwd,
        options,
      });
      const checked = context.checkPresets(input);

      PresetsReport.print(
        context,
        checked.status === OutcomeStatus.Done
          ? PresetsReport.writeCheck(checked.value, context.themes)
          : PresetsReport.writeFailure(checked.failure, input.project, context.themes),
        readFlag(options, 'json'),
      );
    });

export type { CheckCommandContext };
export { createCheckPresetsCommand };
