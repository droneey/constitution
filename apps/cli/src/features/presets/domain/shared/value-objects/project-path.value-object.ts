declare const brand: unique symbol;

type Brand<TBase, TName extends string> = TBase & {
  readonly [brand]: TName;
};

/** A path from the project's root: names joined by `/`, `''` for the root, never `.`, `..` or an empty name. */
type ProjectPath = Brand<string, 'ProjectPath'>;

const checkIsProjectPath = (text: string): text is ProjectPath =>
  text === '' || text.split('/').every((name) => name !== '' && name !== '.' && name !== '..');

// Why: a path a book or a declaration writes may hold `.` and `..`; read, it either stays inside the project or is none.
const normalise = (text: string): string | undefined => {
  const names: string[] = [];

  for (const name of text.split('/')) {
    if (name === '..') {
      if (names.length === 0) {
        return;
      }

      names.pop();
    } else if (name !== '' && name !== '.') {
      names.push(name);
    }
  }

  return names.join('/');
};

const read = (text: string): ProjectPath | undefined => {
  const normalised = text.startsWith('/') ? undefined : normalise(text);

  return normalised !== undefined && checkIsProjectPath(normalised) ? normalised : undefined;
};

const checkIsInside = (path: ProjectPath, folder: ProjectPath): boolean =>
  folder === '' || path === folder || path.startsWith(`${folder}/`);

// Why: a path built from paths the project already holds stays inside it; one that does not is a defect, not a fallback.
const require = (text: string): ProjectPath => {
  const path = read(text);

  if (path === undefined) {
    throw new Error(`A path built from the project's own paths leaves it: ${text}`);
  }

  return path;
};

const ProjectPath = {
  checkIsInside,
  // Why: a path is compared by code point, so its order is the same in every locale.
  compare: (left: ProjectPath, right: ProjectPath): -1 | 0 | 1 => {
    if (left === right) {
      return 0;
    }

    return left < right ? -1 : 1;
  },
  join: (folder: ProjectPath, path: string): ProjectPath | undefined =>
    read(folder === '' ? path : `${folder}/${path}`),
  read,
  require,
  // Why: a path a unit names lies inside its unit, which lies inside the project.
  requireIn: (folder: ProjectPath, path: string): ProjectPath =>
    require(folder === '' ? path : `${folder}/${path}`),
  writeFrom: (folder: ProjectPath, path: ProjectPath): string =>
    folder === '' ? path : path.slice(folder.length + 1),
};

export { ProjectPath };
