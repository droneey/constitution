import { spawnSync } from 'node:child_process';
import { cpSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import {
  bringGrammar,
  buildOwnBook,
  grammarPath,
  OWN_BOOK,
} from '../../src/__tests__/own-book.fixtures';
import { gitEnvironment, layFolder } from '../../src/__tests__/temp-folder.fixtures';

const mainScript = join(import.meta.dir, '..', '..', 'src', 'main.ts');

const MISPLACED_GRAMMAR = 'core/presets/copied/markup.wasm';

const breakGrammar = (project: string): void => {
  bringGrammar(project);
  cpSync(join(project, grammarPath), join(project, OWN_BOOK, MISPLACED_GRAMMAR));
  writeFileSync(join(project, grammarPath), 'a parser');
};

const breakGrammarBesidePresets = (project: string): void => {
  breakGrammar(project);
  writeFileSync(
    join(project, 'constitution.yaml'),
    'books: [acme:code, book-standard:code]\nchapters: [typescript, biome]\nexclude: []\noverrides: []\n',
  );
};

const runJson = (project: string, command: string) => {
  const { status, stdout } = spawnSync(
    'bun',
    [
      mainScript,
      command,
      '--json',
      '--project',
      project,
    ],
    {
      encoding: 'utf8',
      env: gitEnvironment,
    },
  );

  return {
    document: JSON.parse(stdout),
    status,
  };
};

const layBook = (prepare: (project: string) => void): string => {
  const project = layFolder({
    files: buildOwnBook(),
    isRepository: true,
  });

  prepare(project);

  return project;
};

describe("the constitution program on a project's own book", () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly string[];
    readonly prepare: (project: string) => void;
    readonly status: number;
  }>([
    {
      condition: 'when the book brings the grammar its marker reads',
      found: [],
      prepare: bringGrammar,
      status: 0,
    },
    {
      condition: 'when the book lacks the grammar its marker reads',
      found: [
        'grammar-missing page',
      ],
      prepare: () => {},
      status: 1,
    },
    {
      condition: 'when the file of the grammar is no module and another lies among the presets',
      found: [
        `unknown-file ${MISPLACED_GRAMMAR}`,
        'fixture-not-run page',
        'fixture-not-run page',
        'grammar-refused grammars/markup.wasm',
      ],
      prepare: breakGrammar,
      status: 1,
    },
  ])('should check the book and end with its code $condition', ({ found, prepare, status }) => {
    // Arrange
    const project = layBook(prepare);

    // Act
    const run = runJson(project, 'check');

    // Assert
    expect({
      books: run.document.books.map(
        ({
          book,
          findings,
        }: {
          readonly book: string;
          readonly findings: readonly {
            readonly code: string;
            readonly subject: string;
          }[];
        }) => ({
          book,
          findings: findings.map(({ code, subject }) => `${code} ${subject}`),
        }),
      ),
      status: run.status,
    }).toStrictEqual({
      books: [
        {
          book: OWN_BOOK.slice(0, -1),
          findings: found,
        },
      ],
      status,
    });
  });

  it('should write the files of a project whose own book breaks a law', () => {
    // Arrange
    const project = layBook(breakGrammarBesidePresets);

    // Act
    const { document, status } = runJson(project, 'write');

    // Assert
    expect({
      status,
      written: document.written,
    }).toStrictEqual({
      status: 0,
      written: [
        '.droneey/constitution/presets.gen/biome/biome.jsonc',
        'biome.jsonc',
      ],
    });
  });

  it('should tell a faulty book and the files not written in one check', () => {
    // Arrange
    const project = layBook(breakGrammarBesidePresets);

    // Act
    const { document, status } = runJson(project, 'check');

    // Assert
    expect({
      book: document.books[0].findings.at(-1).code,
      paths: document.presets.differences.map(({ path }: { readonly path: string }) => path),
      status,
    }).toStrictEqual({
      book: 'grammar-refused',
      paths: [
        '.droneey/constitution/presets.gen/biome/biome.jsonc',
        'biome.jsonc',
      ],
      status: 1,
    });
  });
});
