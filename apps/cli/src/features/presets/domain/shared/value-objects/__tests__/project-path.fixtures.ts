import { ProjectPath } from '../project-path.value-object';

const buildPath = (text: string): ProjectPath => {
  const path = ProjectPath.read(text);

  if (path === undefined) {
    throw new Error(`A fixture path leaves the project: ${text}`);
  }

  return path;
};

export { buildPath };
