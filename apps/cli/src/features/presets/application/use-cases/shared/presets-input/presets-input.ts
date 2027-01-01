import { resolve } from 'node:path';

import { ProjectFolder } from '../../../../domain/shared/value-objects';

interface PresetsInput {
  readonly project: ProjectFolder;
}

interface UnvalidatedPresetsInput {
  readonly cwd: string;
  readonly options: unknown;
}

// Why: commander types an option as whatever the command line held,
// so `--project` is read as text or left out.
const parsePresetsInput = ({ cwd, options }: UnvalidatedPresetsInput): PresetsInput => {
  const project: unknown = Reflect.get(new Object(options), 'project');

  return {
    project: ProjectFolder.require(
      typeof project === 'string' ? resolve(cwd, project) : resolve(cwd),
    ),
  };
};

export type { PresetsInput };
export { parsePresetsInput };
