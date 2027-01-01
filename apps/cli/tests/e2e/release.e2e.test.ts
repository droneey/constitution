import { spawnSync } from 'node:child_process';
import { mkdirSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import {
  gitEnvironment,
  layFolder,
  layTempFolder,
  readFolderText,
} from '../../src/__tests__/temp-folder.fixtures';

const unit = join(import.meta.dir, '..', '..');

const standardBook = join(unit, '..', '..', 'packages', 'book-standard');

const COMPILE_TIMEOUT_MILLISECONDS = 60_000;

interface ProcessRun {
  readonly folder: string;
  readonly program: string;
  readonly programArguments: readonly string[];
}

const runProcess = ({ folder, program, programArguments }: ProcessRun) =>
  spawnSync(program, programArguments, {
    cwd: folder,
    encoding: 'utf8',
    env: gitEnvironment,
  });

// Why: the program is laid as a release unpacks it, `bin/` beside `books/`,
// and started by a link, as an installer puts it on PATH.
const unpackRelease = (books: Readonly<Record<string, string>>): string => {
  const release = layTempFolder();
  const program = join(release, 'bin', 'constitution');
  const link = join(release, 'constitution');

  runProcess({
    folder: unit,
    program: 'bun',
    programArguments: [
      'build',
      '--compile',
      './src/main.ts',
      '--outfile',
      program,
    ],
  });
  mkdirSync(join(release, 'books'));

  for (const [id, folder] of Object.entries(books)) {
    symlinkSync(folder, join(release, 'books', id));
  }

  symlinkSync(program, link);

  return link;
};

const layProject = (files: Readonly<Record<string, string>> = {}): string =>
  layFolder({
    files: {
      'package.json': '{}\n',
      ...files,
    },
    isRepository: true,
  });

// Why: a unit below the root finds the shipped book too, with nothing installed in its own folder.
const nestedUnit = {
  'packages/a/constitution.yaml':
    'books: [book-standard:code]\nchapters: [typescript]\nexclude: []\noverrides: []\n',
};

describe('the compiled program of an unpacked release', () => {
  it(
    'should start a project, and find nothing to change in it after, by the book beside it',
    () => {
      // Arrange
      const program = unpackRelease({
        'book-standard': standardBook,
      });
      const folder = layProject(nestedUnit);

      // Act
      const statuses = [
        runProcess({
          folder,
          program,
          programArguments: [
            'init',
          ],
        }).status,
        runProcess({
          folder,
          program,
          programArguments: [
            'check',
          ],
        }).status,
      ];

      // Assert
      expect(statuses).toStrictEqual([
        0,
        0,
      ]);
    },
    COMPILE_TIMEOUT_MILLISECONDS,
  );

  it(
    'should refuse to start a project, naming the book, when the program lies without its books',
    () => {
      // Arrange
      const program = unpackRelease({});
      const folder = layProject();

      // Act
      const { status, stdout } = runProcess({
        folder,
        program,
        programArguments: [
          'init',
          '--json',
        ],
      });

      // Assert
      expect({
        declaration: readFolderText(folder, 'constitution.yaml'),
        failure: JSON.parse(stdout),
        status,
      }).toStrictEqual({
        declaration: undefined,
        failure: {
          failure: {
            kind: 'refused',
            refusal: {
              code: 'book-not-found',
              findings: [],
              leaves: [],
              paths: [
                'constitution.yaml: book-standard',
              ],
            },
          },
        },
        status: 1,
      });
    },
    COMPILE_TIMEOUT_MILLISECONDS,
  );
});
