import brand from '@droneey/constitution-brand' with { type: 'json' };
import { AccentScale, chooseOutput, createTheme } from '@droneey/design-cli';

import type { ReportThemes } from '#/features/presets';
import { createDefectLog } from '#/libs/defect-log';
import type { DefectLog } from '#/presentation/bindings';
import { NO_DEFECT_LOG_VARIABLE } from '#/presentation/constants';

type Environment = Readonly<Record<string, string | undefined>>;

interface ProcessHost {
  readonly env: Environment;
  readonly home: string;
  readonly platform: NodeJS.Platform;
}

interface ProcessStreams {
  readonly env: Environment;
  readonly isErrorTerminal: boolean;
  readonly isOutputTerminal: boolean;
}

const DEFECT_LOG_FOLDER = 'droneey-constitution';

const accent = AccentScale.create(brand);

const createProcessDefectLog = ({ env, home, platform }: ProcessHost): DefectLog | undefined =>
  createDefectLog({
    env,
    folderName: DEFECT_LOG_FOLDER,
    home,
    offVariable: NO_DEFECT_LOG_VARIABLE,
    platform,
  });

const createStreamTheme = (env: Environment, isTerminal: boolean): ReportThemes['output'] =>
  createTheme({
    accent,
    output: chooseOutput({
      env,
      flags: {},
      isTerminal,
    }),
  });

const createProcessThemes = ({
  env,
  isErrorTerminal,
  isOutputTerminal,
}: ProcessStreams): ReportThemes => ({
  error: createStreamTheme(env, isErrorTerminal),
  output: createStreamTheme(env, isOutputTerminal),
});

export type { Environment };
export { createProcessDefectLog, createProcessThemes };
