import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { ProgramError } from '#/kernel/errors';

import { AbsolutePath } from '../domain/source/value-objects';

interface TemporaryRepository {
  readonly leave: () => void;
  readonly repository: {
    readonly docsRoute: string;
    readonly root: AbsolutePath;
    readonly url: string;
  };
  readonly root: string;
}

const DOCS_ROUTE = '/docs';

export const REPOSITORY_URL = 'https://github.com/droneey/constitution';

interface EnterRepositoryInput {
  readonly files?: Readonly<Record<string, string>>;
  readonly folders?: readonly string[];
}

export const enterRepository = (input: EnterRepositoryInput): TemporaryRepository => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'constitution-')));

  for (const folder of input.folders ?? []) {
    mkdirSync(join(root, folder), {
      recursive: true,
    });
  }

  for (const [path, text] of Object.entries(input.files ?? {})) {
    mkdirSync(dirname(join(root, path)), {
      recursive: true,
    });
    writeFileSync(join(root, path), text);
  }

  return {
    leave: (): void => {
      rmSync(root, {
        force: true,
        recursive: true,
      });
    },
    repository: {
      docsRoute: DOCS_ROUTE,
      root: AbsolutePath.create(root),
      url: REPOSITORY_URL,
    },
    root,
  };
};

export const captureFailure = (read: () => unknown): unknown => {
  try {
    return read();
  } catch (error) {
    if (error instanceof ProgramError) {
      return {
        cause: error.cause instanceof Error ? error.cause.name : error.cause,
        code: error.code,
        details: error.details,
      };
    }

    return error instanceof Error && 'code' in error
      ? {
          code: error.code,
        }
      : error;
  }
};
