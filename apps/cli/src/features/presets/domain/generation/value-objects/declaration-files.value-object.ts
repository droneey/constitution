import type { ProjectPath } from '../../shared/value-objects';

const DECLARATION = 'constitution.yaml';

/** A declaration git lists: its path, and the folder of the unit it may declare, `''` for the root. */
interface DeclarationFile {
  readonly folder: string;
  readonly path: ProjectPath;
}

// Why: a `constitution.yaml` under a `.droneey/` folder is a book's or a synced folder's file, never a unit's (§2).
const list = (files: readonly ProjectPath[]): readonly DeclarationFile[] =>
  files
    .filter(
      (path) =>
        (path === DECLARATION || path.endsWith(`/${DECLARATION}`)) &&
        !path.split('/').includes('.droneey'),
    )
    .map((path) => ({
      folder: path === DECLARATION ? '' : path.slice(0, -DECLARATION.length - 1),
      path,
    }));

const DeclarationFiles = {
  list,
  // Why: a unit's declaration is named by its path, as a finding about it names it.
  nameOf: (folder: string): string => (folder === '' ? DECLARATION : `${folder}/${DECLARATION}`),
};

export { DeclarationFiles };
