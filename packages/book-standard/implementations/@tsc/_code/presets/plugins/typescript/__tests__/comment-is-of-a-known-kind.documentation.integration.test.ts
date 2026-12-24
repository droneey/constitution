import path from 'node:path';

import { afterEach, describe, expect, it } from 'bun:test';

import {
  layFolder,
  removeLaidFolders,
  runPluginAt,
  unitTsconfig,
} from './published-declarations.fixtures.ts';

afterEach(removeLaidFolders);

const plugin = 'comment-is-of-a-known-kind.documentation.ts';

function layUnit(index: readonly string[]): string {
  return path.join(
    layFolder({
      'unit/package.json': JSON.stringify({
        main: './src/index.ts',
      }),
      'unit/src/generated.ts': '/** Left out. */\nexport const generated = 1;\n',
      'unit/src/index.ts': index.join('\n'),
      'unit/tsconfig.json': unitTsconfig,
    }),
    'unit',
  );
}

describe('comment-is-of-a-known-kind.documentation', () => {
  it('should report each JSDoc on a declaration the package does not publish, and fail', async () => {
    // Arrange
    const unit = layUnit([
      '/** One. */',
      'export type One = 1;',
      '/** A local. */',
      'function local(): void {}',
      '/** Published. */',
      'export function published(): void {',
      '  /** A local in a body. */',
      '  const inner = 1;',
      '}',
      '/** Published, with its members. */',
      'export interface Shape {',
      '  /** A member. */',
      '  readonly side: number;',
      '  readonly nested: {',
      '    /** A member of a member. */',
      '    readonly deep: number;',
      '  };',
      '}',
      'export const make = () => ({',
      '  /** A property of an arrow function. */',
      '  made: 1,',
      '});',
      'export const call = function (',
      '  /** A parameter of a function expression. */',
      '  value: number,',
      '): number {',
      '  return value;',
      '};',
      '/** Throws.',
      ' * @throws {Error} when called */',
      'function thrower(): never {',
      "  throw new Error('a');",
      '}',
      '/** @deprecated kept for old callers */',
      'const old = 1;',
      '/** A local at the end. */',
      'const end = 1;',
      '',
    ]);

    // Act
    const run = await runPluginAt(plugin, unit, []);

    // Assert
    expect(run).toStrictEqual({
      exitCode: 1,
      lines: [
        'src/generated.ts:1: JSDoc on `generated`, which the package does not publish',
        'src/index.ts:3: JSDoc on `local`, which the package does not publish',
        'src/index.ts:7: JSDoc on `inner`, which the package does not publish',
        'src/index.ts:20: JSDoc on `made`, which the package does not publish',
        'src/index.ts:24: JSDoc on `value`, which the package does not publish',
        'src/index.ts:36: JSDoc on `end`, which the package does not publish',
        '6 JSDoc on declarations the package does not publish: delete them, or keep only what a comment of a known kind says',
      ],
    });
  });

  it('should pass when every JSDoc stands on a published declaration or in a file left out', async () => {
    // Arrange
    const unit = layUnit([
      '/** Published. */',
      'export const published = 1;',
      '',
    ]);

    // Act
    const run = await runPluginAt(plugin, unit, [
      'src/generated.ts',
    ]);

    // Assert
    expect(run).toStrictEqual({
      exitCode: 0,
      lines: [],
    });
  });
});
