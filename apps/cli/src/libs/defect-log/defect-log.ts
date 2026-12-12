import { mkdirSync, writeFileSync } from 'node:fs';
import { posix, win32 } from 'node:path';
import { inspect } from 'node:util';

type Environment = Readonly<Record<string, string | undefined>>;

interface DefectLogSettings {
  readonly env: Environment;
  readonly folderName: string;
  readonly home: string;
  readonly offVariable: string;
  readonly platform: NodeJS.Platform;
}

interface StateFolderConvention {
  readonly defaultFolder: readonly string[];
  readonly path: typeof posix;
  readonly variables: readonly string[];
}

const LOG_FILE_NAME = 'last-defect.log';
const LOG_FILE_MODE = 0o600;
const LOG_FOLDER_MODE = 0o700;
const STATE_HOME_VARIABLE = 'XDG_STATE_HOME';

const xdgState: StateFolderConvention = {
  defaultFolder: [
    '.local',
    'state',
  ],
  path: posix,
  variables: [
    STATE_HOME_VARIABLE,
  ],
};

// Why: the XDG specification names no default off Unix,
// so Windows takes its known folder, LocalAppData.
const knownFolderState: StateFolderConvention = {
  defaultFolder: [
    'AppData',
    'Local',
  ],
  path: win32,
  variables: [
    STATE_HOME_VARIABLE,
    'LOCALAPPDATA',
  ],
};

const stateFolderConventions: Readonly<Record<NodeJS.Platform, StateFolderConvention>> = {
  aix: xdgState,
  android: xdgState,
  cygwin: xdgState,
  darwin: xdgState,
  freebsd: xdgState,
  haiku: xdgState,
  linux: xdgState,
  netbsd: xdgState,
  openbsd: xdgState,
  sunos: xdgState,
  win32: knownFolderState,
};

// Why: the XDG specification ignores a variable set to a relative path.
const readStateFolder = (
  { defaultFolder, path, variables }: StateFolderConvention,
  { env, home }: Pick<DefectLogSettings, 'env' | 'home'>,
): string =>
  variables
    .map((variable) => env[variable])
    .find((folder) => folder !== undefined && path.isAbsolute(folder)) ??
  path.join(home, ...defaultFolder);

const createDefectLog = ({ env, folderName, home, offVariable, platform }: DefectLogSettings) => {
  if ((env[offVariable] ?? '') !== '') {
    return undefined;
  }

  const convention = stateFolderConventions[platform];
  const folder = convention.path.join(
    readStateFolder(convention, {
      env,
      home,
    }),
    folderName,
  );
  const path = convention.path.join(folder, LOG_FILE_NAME);

  return {
    path,
    write: (defect: unknown): void => {
      mkdirSync(folder, {
        mode: LOG_FOLDER_MODE,
        recursive: true,
      });
      writeFileSync(path, `${inspect(defect)}\n`, {
        mode: LOG_FILE_MODE,
      });
    },
  };
};

export { createDefectLog };
