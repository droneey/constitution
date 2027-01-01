import type { Brand } from '../types';

type ProjectPath = Brand<string, 'ProjectPath'>;

const checkIsProjectPath = (text: string): text is ProjectPath =>
  // Stryker disable next-line ConditionalExpression,LogicalOperator,MethodExpression,StringLiteral: only a normalised text is checked, and it holds no empty, `.` or `..` name
  text === '' || text.split('/').every((name) => name !== '' && name !== '.' && name !== '..');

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

  // Stryker disable next-line ConditionalExpression: a normalised text always passes the check that brands it
  return normalised !== undefined && checkIsProjectPath(normalised) ? normalised : undefined;
};

const writeIn = (folder: string, path: string): string =>
  folder === '' ? path : `${folder}/${path}`;

interface FileInFolder {
  readonly folder: ProjectPath;
  readonly path: ProjectPath;
}

const checkIsInside = ({ folder, path }: FileInFolder): boolean =>
  folder === '' || path.startsWith(`${folder}/`);

const require = (text: string): ProjectPath => {
  const path = read(text);

  if (path === undefined) {
    // Stryker disable next-line StringLiteral: the message only a person reads
    throw new Error(`A path built from the project's own paths leaves it: ${text}`);
  }

  return path;
};

const ProjectPath = {
  checkIsInside,
  // Why: a path is compared by code point, so its order is the same in every locale.
  compare: (left: ProjectPath, right: ProjectPath): -1 | 0 | 1 => {
    if (left < right) {
      return -1;
    }

    return left > right ? 1 : 0;
  },
  writeIn,
  join: (folder: ProjectPath, path: string): ProjectPath | undefined => read(writeIn(folder, path)),
  // Why: a declaration and a book are found alike, wherever git lists the file that makes its folder one.
  listNamed: (paths: readonly ProjectPath[], name: string): readonly FileInFolder[] =>
    paths
      .filter((path) => `/${path}`.endsWith(`/${name}`))
      .map((path) => ({
        folder: require(path.slice(0, -name.length)),
        path,
      })),
  read,
  require,
  requireIn: (folder: ProjectPath, path: string): ProjectPath => require(writeIn(folder, path)),
  writeFrom: ({ folder, path }: FileInFolder): string =>
    folder === '' ? path : path.slice(folder.length + 1),
};

export type { FileInFolder };
export { ProjectPath };
