import { ProjectPath } from '../project-path.value-object';

/** Reads a fixture's path, which is always a path from the project's root. */
const pathOf = (text: string): ProjectPath => {
  const path = ProjectPath.read(text);

  if (path === undefined) {
    throw new Error(`A fixture path leaves the project: ${text}`);
  }

  return path;
};

export { pathOf };
