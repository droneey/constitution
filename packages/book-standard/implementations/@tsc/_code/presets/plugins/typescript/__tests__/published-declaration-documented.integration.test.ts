import path from 'node:path';

import { afterEach, describe, expect, it } from 'bun:test';

import {
  layFolder,
  removeLaidFolders,
  runPluginAt,
  unitTsconfig,
} from './published-declarations.fixtures.ts';

afterEach(removeLaidFolders);

const plugin = 'published-declaration-documented.ts';

function layUnit(index: readonly string[]): string {
  return path.join(
    layFolder({
      'unit/package.json': JSON.stringify({
        main: './src/index.ts',
      }),
      'unit/src/generated.ts': 'export const generated = 1;\n',
      'unit/src/index.ts': index.join('\n'),
      'unit/src/later.ts': 'export const later = 1;\n',
      'unit/tsconfig.json': unitTsconfig,
    }),
    'unit',
  );
}

describe('published-declaration-documented', () => {
  it('should report each published name no declaration of which carries JSDoc, by file and line, and fail', async () => {
    // Arrange
    const unit = layUnit([
      "export { generated } from './generated.ts';",
      "export { later } from './later.ts';",
      'export function bare(): void {}',
      '/** Documented. */',
      'export function documented(): void {}',
      '/** Documented on its statement. */',
      'export const documentedValue = 1;',
      '',
      'export const first = 1, second = 2;',
      '/** Documented on one overload. */',
      'export function overloaded(value: string): void;',
      'export function overloaded(value: number): void;',
      'export function overloaded(value: unknown): void {}',
      'export function twice(value: string): void;',
      'export function twice(value: unknown): void {}',
      '',
    ]);

    // Act
    const run = await runPluginAt(plugin, unit, [
      'src/generated.ts',
    ]);

    // Assert
    expect(run).toStrictEqual({
      exitCode: 1,
      lines: [
        'src/index.ts:3: `bare` is published with no JSDoc',
        'src/index.ts:9: `first` is published with no JSDoc',
        'src/index.ts:14: `twice` is published with no JSDoc',
        'src/later.ts:1: `later` is published with no JSDoc',
        '4 published declarations with no JSDoc: tell each caller what the declaration does for it',
      ],
    });
  });

  it('should pass when every published name carries JSDoc', async () => {
    // Arrange
    const unit = layUnit([
      '/** Documented. */',
      'export const documented = 1;',
      '',
    ]);

    // Act
    const run = await runPluginAt(plugin, unit, []);

    // Assert
    expect(run).toStrictEqual({
      exitCode: 0,
      lines: [],
    });
  });
});
