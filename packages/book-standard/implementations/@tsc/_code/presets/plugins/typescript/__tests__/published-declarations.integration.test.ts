import path from 'node:path';

import { afterAll, afterEach, describe, expect, it, spyOn } from 'bun:test';

import { isVariableStatement, SyntaxKind } from 'typescript/unstable/ast';
import { API } from 'typescript/unstable/async';

import type { PublishedUnit } from '../published-declarations.ts';
import { nameHost } from '../published-declarations.ts';
import {
  layFolder,
  readUnitAt,
  removeLaidFolders,
  unitTsconfig,
} from './published-declarations.fixtures.ts';

const opened: PublishedUnit[] = [];

afterEach(async () => {
  await Promise.all(opened.splice(0).map((unit) => unit.close()));
});

afterAll(removeLaidFolders);

const libraryFiles = {
  'shared/outside.ts': 'export const outside = 1;\n',
  'unit/left-out.globs': 'src/space.ts\n\nsrc/types.ts\n',
  'unit/node_modules/dep/index.ts': 'export const dep = 1;\n',
  'unit/node_modules/dep/package.json': JSON.stringify({
    name: 'dep',
    types: './index.ts',
  }),
  'unit/package.json': JSON.stringify({
    bin: {
      a: './src/cli.ts',
    },
    exports: {
      '.': {
        default: './dist/index.js',
        types: './dist/index.d.ts',
      },
      './package.json': './package.json',
      './styles.css': './styles.css',
    },
    name: 'a',
  }),
  'unit/src/broken.ts': 'const;\n',
  'unit/src/cli.ts': "console.log('a');\n",
  'unit/src/defaults.ts': 'const local = 1;\nexport default local;\n',
  'unit/src/globals.d.ts': 'declare const injected: number;\n',
  'unit/src/helpers.ts': 'export function helper(): void {}\nexport interface Helped {}\n',
  'unit/src/index.ts': [
    "import type { helper, Helped } from './helpers.ts';",
    "import { outside } from '../../shared/outside.ts';",
    "import { dep } from 'dep';",
    '',
    'export const answer = outside + dep;',
    'export function greet(name: string): string;',
    'export function greet(name: number): string;',
    'export function greet(name: unknown): string {',
    '  return String(name);',
    '}',
    'export { helper, type Helped };',
    "export { type Mode, type hidden, value } from './modes.ts';",
    "export type { typedFunction } from './types.ts';",
    "export * as space from './space.ts';",
    "export * as again from './space.ts';",
    "export type * as types from './types.ts';",
    "export * as typesAsValues from './types.ts';",
    "export * from './more.ts';",
    "export { nothing } from './more.ts';",
    "export { default as fromDefault } from './defaults.ts';",
    'export default function () {}',
    '',
  ].join('\n'),
  'unit/src/modes.ts':
    "export type Mode = 'a' | 'b';\nexport const value = 1;\nexport const hidden = 2;\n",
  'unit/src/more.ts': 'export const more = 1;\n',
  'unit/src/space.ts': 'export const inner = 1;\nexport interface Room {}\n',
  'unit/src/types.ts':
    'export interface Typed {}\nexport function typedFunction(): void {}\nexport const typedValue = 1;\n',
  'unit/tsconfig.json': unitTsconfig,
};

async function readLibrary(args: readonly string[]): Promise<{
  readonly root: string;
  readonly unit: PublishedUnit;
}> {
  const root = layFolder(libraryFiles);
  const unit = await readUnitAt(path.join(root, 'unit'), args);

  opened.push(unit);

  return {
    root,
    unit,
  };
}

// Why: a TypeScript path is its file's name in lower case where the disk ignores case.
function nameFrom(root: string, file: string): string {
  return path.relative(path.join(root, 'unit').toLowerCase(), file.toLowerCase());
}

describe('readPublishedUnit', () => {
  it('should publish what the entries export, through re-exports, type-only exports and namespaces', async () => {
    // Arrange
    const args: readonly string[] = [];

    // Act
    const { root, unit } = await readLibrary(args);

    // Assert
    expect(
      unit.published.map(({ file, node }) => `${nameFrom(root, file)} ${nameHost(node)}`).sort(),
    ).toStrictEqual([
      'src/defaults.ts `local`',
      'src/helpers.ts `Helped`',
      'src/index.ts `answer`',
      'src/index.ts `greet`',
      'src/index.ts `greet`',
      'src/index.ts `greet`',
      'src/index.ts a FunctionDeclaration',
      'src/modes.ts `Mode`',
      'src/modes.ts `value`',
      'src/more.ts `more`',
      'src/space.ts `Room`',
      'src/space.ts `inner`',
      'src/types.ts `Typed`',
      'src/types.ts `Typed`',
      'src/types.ts `typedFunction`',
      'src/types.ts `typedValue`',
    ]);
  });

  it('should give the declarations of one name one symbol', async () => {
    // Arrange
    const args: readonly string[] = [];

    // Act
    const { unit } = await readLibrary(args);

    // Assert
    const symbolsOf = (name: string): ReadonlySet<number> =>
      new Set(
        unit.published.filter(({ node }) => nameHost(node) === name).map(({ symbol }) => symbol),
      );

    expect([
      symbolsOf('`greet`').size,
      symbolsOf('`Typed`').size,
      symbolsOf('`answer`').isSubsetOf(symbolsOf('`greet`')),
    ]).toStrictEqual([
      1,
      1,
      false,
    ]);
  });

  it("should list the unit's own files, its declaration files, node_modules and files outside it left out", async () => {
    // Arrange
    const args: readonly string[] = [];

    // Act
    const { unit } = await readLibrary(args);

    // Assert
    expect(
      unit.files
        .map(({ name, source }) => [
          name,
          path.basename(source.fileName),
        ])
        .sort(),
    ).toStrictEqual([
      [
        'src/broken.ts',
        'broken.ts',
      ],
      [
        'src/cli.ts',
        'cli.ts',
      ],
      [
        'src/defaults.ts',
        'defaults.ts',
      ],
      [
        'src/helpers.ts',
        'helpers.ts',
      ],
      [
        'src/index.ts',
        'index.ts',
      ],
      [
        'src/modes.ts',
        'modes.ts',
      ],
      [
        'src/more.ts',
        'more.ts',
      ],
      [
        'src/space.ts',
        'space.ts',
      ],
      [
        'src/types.ts',
        'types.ts',
      ],
    ]);
  });

  it('should leave out of the files those a glob or a file of globs names, and publish them still', async () => {
    // Arrange
    const args = [
      '@left-out.globs',
      'src/m*.ts',
    ];

    // Act
    const { unit } = await readLibrary(args);

    // Assert
    expect([
      unit.files.map(({ name }) => name).sort(),
      unit.published.length,
    ]).toStrictEqual([
      [
        'src/broken.ts',
        'src/cli.ts',
        'src/defaults.ts',
        'src/helpers.ts',
        'src/index.ts',
      ],
      16,
    ]);
  });

  it('should publish the source module a built entry was built from', async () => {
    // Arrange
    const root = layFolder({
      'unit/package.json': JSON.stringify({
        main: './dist/view.js',
      }),
      'unit/src/view.tsx': 'export const view = 1;\n',
      'unit/tsconfig.json': unitTsconfig,
    });

    // Act
    const unit = await readUnitAt(path.join(root, 'unit'), []);

    opened.push(unit);

    // Assert
    expect(
      unit.published.map(({ file, node }) => `${nameFrom(root, file)} ${nameHost(node)}`),
    ).toStrictEqual([
      'src/view.tsx `view`',
    ]);
  });

  it('should refuse an entry no file of the project holds, and close the API', async () => {
    // Arrange
    const root = layFolder({
      'unit/package.json': JSON.stringify({
        main: './dist/gone.js',
      }),
      'unit/src/view.ts': 'export const view = 1;\n',
      'unit/tsconfig.json': unitTsconfig,
    });
    const close = spyOn(API.prototype, 'close');

    // Act
    const reading = readUnitAt(path.join(root, 'unit'), []);

    // Assert
    expect([
      await reading.catch((error: unknown) => error),
      close.mock.calls.length,
    ]).toStrictEqual([
      new Error('The entry dist/gone.js is not a file of the TypeScript project'),
      1,
    ]);
    close.mockRestore();
  });

  it('should refuse a unit no TypeScript project opens at', async () => {
    // Arrange
    const root = layFolder({
      'unit/package.json': JSON.stringify({}),
    });

    // Act
    const reading = readUnitAt(path.join(root, 'unit'), []);

    // Assert
    expect(await reading.catch((error: unknown) => error)).toStrictEqual(
      new Error(`No TypeScript project opens at ${path.join(root, 'unit')}`),
    );
  });

  it('should close the API when the caller closes the unit', async () => {
    // Arrange
    const { unit } = await readLibrary([]);
    const close = spyOn(API.prototype, 'close');

    // Act
    await unit.close();

    // Assert
    expect(close).toHaveBeenCalledTimes(1);
    close.mockRestore();
  });
});

describe('nameHost', () => {
  it('should name a variable statement that declares nothing by its kind', async () => {
    // Arrange
    const { unit } = await readLibrary([]);
    const broken = unit.files.find(({ name }) => name === 'src/broken.ts');

    // Act
    const name = broken?.source.statements.map(nameHost);

    // Assert
    expect(name).toStrictEqual([
      `a ${SyntaxKind[SyntaxKind.VariableStatement]}`,
    ]);
  });

  it("should name a variable statement by its first declaration's name", async () => {
    // Arrange
    const { unit } = await readLibrary([]);
    const index = unit.files.find(({ name }) => name === 'src/index.ts');

    // Act
    const names = index?.source.statements.filter(isVariableStatement).map(nameHost);

    // Assert
    expect(names).toStrictEqual([
      '`answer`',
    ]);
  });
});
