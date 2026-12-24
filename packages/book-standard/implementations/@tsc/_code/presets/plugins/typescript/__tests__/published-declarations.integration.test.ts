import path from 'node:path';

import { describe, expect, it, onTestFinished, spyOn } from 'bun:test';

import { SyntaxKind } from 'typescript/ast';
import { API } from 'typescript/async';

import { layFolder } from '../../../../../../../core/_code/presets/plugins/shell/__tests__/shell-script.fixtures.ts';
import type { PublishedUnit } from '../published-declarations.ts';
import { nameHost } from '../published-declarations.ts';
import { layUnit, readUnitAt } from './published-declarations.fixtures.ts';

const libraryFiles = {
  '../shared/outside.ts': 'export const outside = 1;\n',
  'left-out.globs': 'src/space.ts\n\nsrc/types.ts\n',
  'node_modules/dep/index.ts': 'export const dep = 1;\n',
  'node_modules/dep/package.json': JSON.stringify({
    name: 'dep',
    types: './index.ts',
  }),
  'package.json': JSON.stringify({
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
  'src/broken.ts': 'const;\n',
  'src/cli.ts': "console.log('a');\n",
  'src/defaults.ts': 'const local = 1;\nexport default local;\n',
  'src/globals.d.ts': 'declare const injected: number;\n',
  'src/helpers.ts': 'export function helper(): void {}\nexport interface Helped {}\n',
  'src/index.ts': [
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
  'src/modes.ts':
    "export type Mode = 'a' | 'b';\nexport const value = 1;\nexport const hidden = 2;\n",
  'src/more.ts': 'export const more = 1;\n',
  'src/space.ts': 'export const inner = 1;\nexport interface Room {}\n',
  'src/types.ts':
    'export interface Typed {}\nexport function typedFunction(): void {}\nexport const typedValue = 1;\n',
};

async function readLibrary(args?: readonly string[]): Promise<PublishedUnit> {
  const unit = await readUnitAt(layUnit(libraryFiles), args);

  onTestFinished(() => unit.close());

  return unit;
}

function listPublishedNames({ published }: PublishedUnit): readonly string[] {
  return published
    .map(({ file, node }) => `${file.slice(file.lastIndexOf('/unit/') + 1)} ${nameHost(node)}`)
    .sort();
}

describe('readPublishedUnit', () => {
  it('should publish what the entries export, through re-exports, type-only exports and namespaces', async () => {
    // Act
    const unit = await readLibrary();

    // Assert
    expect(listPublishedNames(unit)).toStrictEqual([
      'unit/src/defaults.ts `local`',
      'unit/src/helpers.ts `Helped`',
      'unit/src/index.ts `answer`',
      'unit/src/index.ts `greet`',
      'unit/src/index.ts `greet`',
      'unit/src/index.ts `greet`',
      'unit/src/index.ts a FunctionDeclaration',
      'unit/src/modes.ts `Mode`',
      'unit/src/modes.ts `value`',
      'unit/src/more.ts `more`',
      'unit/src/space.ts `Room`',
      'unit/src/space.ts `inner`',
      'unit/src/types.ts `Typed`',
      'unit/src/types.ts `Typed`',
      'unit/src/types.ts `typedFunction`',
      'unit/src/types.ts `typedValue`',
    ]);
  });

  it("should list the unit's own files, its declaration files, node_modules and files outside it left out", async () => {
    // Act
    const unit = await readLibrary();

    // Assert
    expect(
      unit.files
        .map(({ name, source }) => `${name} holds ${path.basename(source.fileName)}`)
        .sort(),
    ).toStrictEqual([
      'src/broken.ts holds broken.ts',
      'src/cli.ts holds cli.ts',
      'src/defaults.ts holds defaults.ts',
      'src/helpers.ts holds helpers.ts',
      'src/index.ts holds index.ts',
      'src/modes.ts holds modes.ts',
      'src/more.ts holds more.ts',
      'src/space.ts holds space.ts',
      'src/types.ts holds types.ts',
    ]);
  });

  it('should leave out of the files those a glob or a file of globs names, and publish them still', async () => {
    // Act
    const unit = await readLibrary([
      '@left-out.globs',
      'src/m*.ts',
    ]);

    // Assert
    expect(unit.files.map(({ name }) => name).sort()).toStrictEqual([
      'src/broken.ts',
      'src/cli.ts',
      'src/defaults.ts',
      'src/helpers.ts',
      'src/index.ts',
    ]);
    expect(unit.published).toHaveLength(16);
  });

  it('should publish the source module a built entry was built from', async () => {
    // Arrange
    const folder = layUnit({
      'package.json': JSON.stringify({
        main: './dist/view.js',
      }),
      'src/view.tsx': 'export const view = 1;\n',
    });

    // Act
    const unit = await readUnitAt(folder);

    onTestFinished(() => unit.close());

    // Assert
    expect(listPublishedNames(unit)).toStrictEqual([
      'unit/src/view.tsx `view`',
    ]);
  });

  it('should refuse an entry no file of the project holds, and close the API', async () => {
    // Arrange
    const folder = layUnit({
      'package.json': JSON.stringify({
        main: './dist/gone.js',
      }),
      'src/view.ts': 'export const view = 1;\n',
    });
    const close = spyOn(API.prototype, 'close');

    // Act
    const reading = readUnitAt(folder);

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
    const folder = layFolder({
      'package.json': '{}',
    });

    // Act
    const reading = readUnitAt(folder);

    // Assert
    expect(await reading.catch((error: unknown) => error)).toStrictEqual(
      new Error(`No TypeScript project opens at ${folder}`),
    );
  });

  it('should close the API when the caller closes the unit', async () => {
    // Arrange
    const unit = await readLibrary();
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
    const unit = await readLibrary();
    const broken = unit.files.find(({ name }) => name === 'src/broken.ts');

    // Act
    const name = broken?.source.statements.map(nameHost);

    // Assert
    expect(name).toStrictEqual([
      `a ${SyntaxKind[SyntaxKind.VariableStatement]}`,
    ]);
  });
});
