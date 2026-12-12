import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';

// Why: a spec runs from the package or from a copy of it, such as Stryker's sandbox,
// so paths are found from the repository's root, the nearest folder above that holds `.git`.
const findRepositoryRoot = (folder: string): string => {
  const parent = dirname(folder);

  if (existsSync(join(folder, '.git'))) {
    return folder;
  }

  if (parent === folder) {
    throw new Error('no repository holds the specs');
  }

  return findRepositoryRoot(parent);
};

const repositoryRoot = findRepositoryRoot(import.meta.dir);

export { repositoryRoot };
