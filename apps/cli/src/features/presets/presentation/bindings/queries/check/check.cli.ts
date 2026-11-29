import { Command } from 'commander';

import type { PresetsCheck } from '../../../../application/use-cases';
import { PresetsReport, parsePresetsOptions } from '../../../utils';
import type { PresetsCommandContext, PresetsUseCase } from '../../presets-command.types';

/** What `presets check` needs: the command's context and the check use case. */
interface CheckCommandContext extends PresetsCommandContext {
  readonly checkPresets: PresetsUseCase<PresetsCheck>;
}

/** Builds `constitution presets check`: it compares the project with what a write would make, changing nothing. */
const createPresetsCheckCommand = (context: CheckCommandContext): Command =>
  new Command('check')
    .description(
      'Check that the files the books set hold what `constitution presets write` would write; it changes nothing.',
    )
    .option('--project <dir>', 'the project to check, from its root (default: the working folder)')
    .action((_options: unknown, command: Command): void => {
      const { project } = parsePresetsOptions({
        cwd: context.cwd,
        raw: command.opts(),
      });
      const checked = context.checkPresets({
        project,
      });

      PresetsReport.print(
        context,
        checked.isDone
          ? PresetsReport.writeCheck(checked.value)
          : PresetsReport.writeFailure(checked.failure, project),
      );
    });

export type { CheckCommandContext };
export { createPresetsCheckCommand };
