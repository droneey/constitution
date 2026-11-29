import { Command } from 'commander';

import type { PresetsWrite } from '../../../../application/use-cases';
import { PresetsReport, parsePresetsOptions } from '../../../utils';
import type { PresetsCommandContext, PresetsUseCase } from '../../presets-command.types';

/** What `presets write` needs: the command's context and the write use case. */
interface WriteCommandContext extends PresetsCommandContext {
  readonly writePresets: PresetsUseCase<PresetsWrite>;
}

/** Builds `constitution presets write`: it writes what the books set, and prints what it wrote, removed and left. */
const createPresetsWriteCommand = (context: WriteCommandContext): Command =>
  new Command('write')
    .description(
      "Write the files the books set: each unit's presets.gen/ whole, and the books' leaves in the project's own files.",
    )
    .option('--project <dir>', 'the project to write, from its root (default: the working folder)')
    .action((_options: unknown, command: Command): void => {
      const { project } = parsePresetsOptions({
        cwd: context.cwd,
        raw: command.opts(),
      });
      const written = context.writePresets({
        project,
      });

      PresetsReport.print(
        context,
        written.isDone
          ? PresetsReport.writeWrite(written.value)
          : PresetsReport.writeFailure(written.failure, project),
      );
    });

export type { WriteCommandContext };
export { createPresetsWriteCommand };
