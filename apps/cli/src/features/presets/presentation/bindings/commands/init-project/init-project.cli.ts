import { Command } from 'commander';

import type { ProjectInit } from '../../../../application/use-cases';
import { OutcomeStatus } from '../../../../application/use-cases';
import { PresetsReport } from '../../../renderers';
import type { PresetsUseCase } from '../../../types';
import { readCommandOptions } from '../../shared/command-options';
import type { WriteCommandContext } from '../write-presets';
import { runWrite, WRITE_FORCE_OPTION, WRITE_JSON_OPTION } from '../write-presets';
import { INIT_PROJECT_OPTION, INIT_SUMMARY, initDescription } from './init-project.messages';

interface InitCommandContext extends WriteCommandContext {
  readonly initProject: PresetsUseCase<ProjectInit>;
}

const createInitProjectCommand = (context: InitCommandContext): Command =>
  new Command('init')
    .summary(INIT_SUMMARY)
    .description(initDescription)
    .option('--project <dir>', INIT_PROJECT_OPTION)
    .option('--force', WRITE_FORCE_OPTION)
    .option('--json', WRITE_JSON_OPTION)
    .action(async (_options: unknown, command: Command): Promise<void> => {
      const { input, isForced, isJson } = readCommandOptions(context, command);
      const started = context.initProject(input);

      PresetsReport.print(
        context,
        started.status === OutcomeStatus.Done
          ? PresetsReport.writeInit(
              started.value,
              await runWrite(context, {
                ...input,
                confirmed: [],
                isForced,
              }),
              context.themes,
            )
          : PresetsReport.writeFailure(started.failure, input.project, context.themes),
        isJson,
      );
    });

export type { InitCommandContext };
export { createInitProjectCommand };
