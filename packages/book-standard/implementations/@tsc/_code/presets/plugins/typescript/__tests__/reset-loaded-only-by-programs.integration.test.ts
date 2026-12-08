import { readFileSync, symlinkSync } from 'node:fs';
import path from 'node:path';

import { afterAll, describe, expect, it } from 'bun:test';

import { API } from 'typescript/async';

import { layFolder, removeLaidFolders, unitTsconfig } from './published-declarations.fixtures.ts';

afterAll(removeLaidFolders);

const book = path.join(import.meta.dir, '../../../../../../..');

// Each type error, by the file it stands in and its code.
async function checkUnit(unit: string): Promise<
  readonly (readonly [
    string,
    number,
  ])[]
> {
  const api = new API({
    cwd: unit,
  });

  try {
    const snapshot = await api.createSnapshot({
      openProjects: [
        path.join(unit, 'tsconfig.json'),
      ],
    });
    const diagnostics = (await snapshot.getProjects()[0]?.program.getSemanticDiagnostics()) ?? [];

    return diagnostics.map(({ code, fileName }) => [
      path.basename(fileName ?? ''),
      code,
    ]);
  } finally {
    await api.close();
  }
}

describe('reset-loaded-only-by-programs', () => {
  it('should type what JSON.parse returns as unknown, and narrow what filter(Boolean) keeps, once the project loads it', async () => {
    // Arrange
    const unit = path.join(
      layFolder({
        'unit/src/filtered.ts':
          'export const present: number[] = [1, undefined].filter(Boolean);\n',
        'unit/src/parsed.ts': "export const parsed: number = JSON.parse('1');\n",
        'unit/src/reset.d.ts': readFileSync(
          path.join(import.meta.dir, '../reset-loaded-only-by-programs.ts'),
          'utf8',
        ),
        'unit/tsconfig.json': unitTsconfig,
      }),
      'unit',
    );

    // Why: the unit resolves the reset from the book's own install, as a project resolves its own.
    symlinkSync(path.join(book, 'node_modules'), path.join(unit, 'node_modules'));

    // Act
    const errors = await checkUnit(unit);

    // Assert
    expect(errors).toStrictEqual([
      [
        'parsed.ts',
        2322,
      ],
    ]);
  });
});
