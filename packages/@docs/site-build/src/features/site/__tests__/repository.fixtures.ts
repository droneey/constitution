import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { layTempFolder } from '#/__tests__/temp-folder.fixtures';

import { AbsolutePath } from '../domain/source/value-objects';

interface TemporaryRepository {
  readonly docsRoute: string;
  readonly root: AbsolutePath;
  readonly url: string;
}

export const REPOSITORY_URL = 'https://github.com/droneey/constitution';

export const enterRepository = (
  files: Readonly<Record<string, string>> = {},
  setRemoval?: (remove: () => void) => void,
): TemporaryRepository => {
  const root = layTempFolder(setRemoval);

  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), {
      recursive: true,
    });
    writeFileSync(join(root, path), text);
  }

  return {
    docsRoute: '/docs',
    root: AbsolutePath.create(root),
    url: REPOSITORY_URL,
  };
};
