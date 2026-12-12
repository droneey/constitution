import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterAll, beforeAll, describe, expect, it } from 'bun:test';

import { catchFailure } from '#/__tests__/failure.fixtures.ts';

import {
  IMPORT_SCENARIO,
  runImportGraphSuite,
} from '../../../application/contracts/__tests__/import-graph.suite.ts';
import { DefectError } from '../../../application/errors';
import { UnitRelativePath } from '../../../domain/unit-specs/value-objects';
import { createTranspilerImportGraphAdapter } from '../transpiler-import-graph.adapter.ts';

const outerFolderPath = realpathSync(mkdtempSync(join(tmpdir(), 'stryker-bun-import-graph-')));
const unitFolderPath = join(outerFolderPath, 'unit');

const SOURCE_LIMIT_BYTES = 1_048_576;

// Why: a comment fills the source to the size, with no import the transpiler reads.
const createSourceTextOfSize = (sizeBytes: number): string =>
  `${"import { rate } from './rate.ts';\n//".padEnd(sizeBytes - 1, 'x')}\n`;

const unitFiles: Readonly<Record<string, string>> = {
  ...Object.fromEntries(
    Object.entries(IMPORT_SCENARIO).map(([filePath, text]) => [
      `unit/${filePath}`,
      text,
    ]),
  ),
  'outside.ts': 'export const outside = 1;\n',
  'unit/node_modules/shop/index.ts': 'export const shop = 1;\n',
  // Why: a file Bun reads as markup imports React's runtime of markup, which a project with one
  // installs.
  'unit/node_modules/react/index.js': 'export {};\n',
  'unit/node_modules/react/jsx-dev-runtime.js': 'export {};\n',
  'unit/node_modules/react/package.json': '{ "name": "react", "main": "index.js" }\n',
  'unit/node_modules/shop/package.json': '{ "name": "shop", "main": "index.ts" }\n',
  // Why: an angle-bracket cast only TypeScript reads; a markup reader refuses it.
  'unit/src/cart.ts':
    "import { shop } from 'shop';\nimport { outside } from '../../outside.ts';\nimport { rate } from './rate.ts';\nimport { view } from './view.tsx';\nimport 'node:path';\n\nexport const cart = <unknown>[shop, outside, rate, view];\n",
  'unit/src/full.ts': createSourceTextOfSize(SOURCE_LIMIT_BYTES),
  'unit/src/huge.ts': createSourceTextOfSize(SOURCE_LIMIT_BYTES + 1),
  'unit/src/rate.ts': 'export const rate = 1;\n',
  'unit/src/view.tsx': "import { rate } from './rate.ts';\n\nexport const view = <b>{rate}</b>;\n",
  'unit/src/legacy.js': "import { rate } from './rate.ts';\n\nexport const legacy = rate;\n",
  'unit/src/stale.ts':
    "import { gone } from './gone.ts';\nimport { rate } from './rate.ts';\n\nexport const stale = [gone, rate];\n",
};

for (const [filePath, text] of Object.entries(unitFiles)) {
  mkdirSync(dirname(join(outerFolderPath, filePath)), {
    recursive: true,
  });
  writeFileSync(join(outerFolderPath, filePath), text);
}

const startFolderPath = process.cwd();

// Why: Stryker runs the program in the unit,
// where the name of a module of the runtime reads as a path inside it.
beforeAll(() => {
  process.chdir(unitFolderPath);
});

afterAll(() => {
  process.chdir(startFolderPath);
  rmSync(outerFolderPath, {
    force: true,
    recursive: true,
  });
});

const graph = createTranspilerImportGraphAdapter({
  unitFolderPath,
});

runImportGraphSuite({
  createGraph: () => graph,
  implementationName: 'the transpiler',
});

describe('createTranspilerImportGraphAdapter', () => {
  it.each([
    {
      condition:
        'a TypeScript file imports files of the unit, a dependency, a file outside and a module of the runtime',
      filePath: 'src/cart.ts',
      importedPaths: [
        'src/rate.ts',
        'src/view.tsx',
      ],
    },
    {
      condition: 'a file Bun reads as markup imports a file of the unit',
      filePath: 'src/view.tsx',
      importedPaths: [
        'src/rate.ts',
      ],
    },
    {
      condition: 'a file imports one that is not there',
      filePath: 'src/stale.ts',
      importedPaths: [
        'src/rate.ts',
      ],
    },
    {
      condition: 'the file is as large as its limit',
      filePath: 'src/full.ts',
      importedPaths: [
        'src/rate.ts',
      ],
    },
    {
      condition: 'the file is no TypeScript',
      filePath: 'src/legacy.js',
      importedPaths: [],
    },
  ])(
    'should list only the files of the unit a file imports when $condition',
    ({ filePath, importedPaths }) => {
      // Act
      const found = graph.listImportedPaths(UnitRelativePath.create(filePath));

      // Assert
      expect(found).toStrictEqual(importedPaths.map(UnitRelativePath.create));
    },
  );

  it.each([
    {
      condition: 'the file is not there',
      filePath: 'src/gone.ts',
    },
    {
      condition: 'the file is larger than its limit',
      filePath: 'src/huge.ts',
    },
  ])('should fail with a defect of its own when $condition', async ({ filePath }) => {
    // Act
    const failure = await catchFailure({
      call: () => graph.listImportedPaths(UnitRelativePath.create(filePath)),
      kind: DefectError,
    });

    // Assert
    expect(failure?.cause).toBeInstanceOf(Error);
  });
});
