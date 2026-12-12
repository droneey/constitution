import type { ProjectPath } from '../../shared/value-objects';

const DECLARATION = 'constitution.yaml';

interface DeclarationFile {
  readonly folder: string;
  readonly path: ProjectPath;
}

// Why: a `constitution.yaml` under a `.droneey/` folder is a book's or a synced folder's file,
// never a unit's.
const list = (files: readonly ProjectPath[]): readonly DeclarationFile[] =>
  files
    .filter(
      (path) =>
        (path === DECLARATION || path.endsWith(`/${DECLARATION}`)) &&
        !path.split('/').includes('.droneey'),
    )
    .map((path) => ({
      folder: path.slice(0, -DECLARATION.length - 1),
      path,
    }));

const DeclarationFiles = {
  checkHasRoot: (declarations: readonly Pick<DeclarationFile, 'folder'>[]): boolean =>
    declarations.some(({ folder }) => folder === ''),
  list,
  buildName: (folder: string): string => (folder === '' ? DECLARATION : `${folder}/${DECLARATION}`),
};

export { DeclarationFiles };
