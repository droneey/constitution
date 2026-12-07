import { readFileSync, statSync } from 'node:fs';
import { dirname, extname, isAbsolute, join, relative } from 'node:path';

import { recognise } from '#/libs/errors';

import type { ImportGraphPort } from '../../application/contracts';
import { DefectError } from '../../application/errors';
import { UnitRelativePath } from '../../domain/unit-specs/value-objects';

interface TranspilerImportGraphOptions {
  readonly unitFolderPath: string;
}

const loadersByExtension: ReadonlyMap<string, Bun.JavaScriptLoader> = new Map([
  [
    '.ts',
    'ts',
  ],
  [
    '.tsx',
    // Stryker disable next-line StringLiteral: Bun's default loader reads markup as `tsx` does
    'tsx',
  ],
]);

// Why: the largest source of a unit holds tens of kilobytes, so a file twenty times that is no source
// a person wrote.
const SOURCE_LIMIT_BYTES = 1_048_576;

const checkIsResolveFailure = (caught: unknown): boolean => caught instanceof ResolveMessage;

const resolvePaths = (specifier: string, folderPath: string): readonly string[] => {
  try {
    return [
      Bun.resolveSync(specifier, folderPath),
    ];
  } catch (error) {
    recognise({
      caught: error,
      isRecognised: checkIsResolveFailure,
    });

    // Stryker disable next-line ArrayDeclaration: the caller keeps only absolute paths, which no added text is
    return [];
  }
};

const listImports = (unitFolderPath: string, filePath: string): readonly UnitRelativePath[] => {
  const loader = loadersByExtension.get(extname(filePath));

  if (loader === undefined) {
    return [];
  }

  const absolutePath = join(unitFolderPath, filePath);

  if (statSync(absolutePath).size > SOURCE_LIMIT_BYTES) {
    // Stryker disable next-line StringLiteral: the message only a person reads
    throw new RangeError(`${filePath} holds more than ${SOURCE_LIMIT_BYTES} bytes`);
  }

  // Stryker disable next-line StringLiteral: Bun's transpiler reads bytes as UTF-8 when no encoding is named
  const sourceText = readFileSync(absolutePath, 'utf8');

  return new Bun.Transpiler({
    loader,
  })
    .scanImports(sourceText)
    .flatMap(({ path: specifier }) => resolvePaths(specifier, dirname(absolutePath)))
    .filter((targetPath) => isAbsolute(targetPath))
    .map((targetPath) => relative(unitFolderPath, targetPath))
    .filter(UnitRelativePath.checkIs);
};

const createTranspilerImportGraphAdapter = ({
  unitFolderPath,
}: TranspilerImportGraphOptions): ImportGraphPort => ({
  listImportedPaths: (filePath) => {
    try {
      return listImports(unitFolderPath, filePath);
    } catch (error) {
      // Stryker disable next-line StringLiteral: the message only a person reads
      throw new DefectError(`Reading the imports of ${filePath} failed`, {
        cause: error,
      });
    }
  },
});

export { createTranspilerImportGraphAdapter };
