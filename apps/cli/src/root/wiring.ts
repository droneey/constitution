import { createCheckPresets, createWritePresets } from '#/features/presets';
import {
  createProjectFiles,
  createStepRunner,
} from '#/features/presets/infrastructure/file-system';
import { createVersionControl } from '#/features/presets/infrastructure/git';
import { createJsoncText } from '#/features/presets/infrastructure/jsonc-text';
import { createModelQueries } from '#/features/presets/infrastructure/model';
import { createTomlText } from '#/features/presets/infrastructure/toml-text';
import { createYamlText } from '#/features/presets/infrastructure/yaml-text';

import type { ProgramDependencies } from './program';

/** What the wiring takes from the process: the working folder, the environment git runs with, and the writers. */
interface ProcessPlaces {
  readonly cwd: string;
  readonly env: Readonly<Record<string, string>>;
  readonly write: (text: string) => void;
  readonly writeError: (text: string) => void;
}

/** Wires the program's use cases to their adapters: git, the disk, the format libraries and the model. */
const createWiring = (places: ProcessPlaces): ProgramDependencies => {
  const dependencies = {
    jsonText: createJsoncText(),
    modelQueries: createModelQueries(),
    projectFiles: createProjectFiles(),
    stepRunner: createStepRunner(),
    tomlText: createTomlText(),
    versionControl: createVersionControl({
      env: places.env,
    }),
    yamlText: createYamlText(),
  };

  return {
    checkPresets: createCheckPresets(dependencies),
    cwd: places.cwd,
    write: places.write,
    writeError: places.writeError,
    writePresets: createWritePresets(dependencies),
  };
};

export { createWiring };
