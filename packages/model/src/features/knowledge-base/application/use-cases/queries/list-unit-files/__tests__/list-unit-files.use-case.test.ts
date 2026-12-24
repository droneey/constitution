import { describe, expect, it } from 'bun:test';

import type { BookFiles } from '../../../../../domain/book/value-objects';
import { buildDecodedDeclaration } from '../../../../../domain/declaration/value-objects/__tests__/declaration.fixtures';
import { stdPresetFiles } from '../../../../../domain/preset/services/__tests__/unit-files.fixtures';
import { requireDefined } from '../../../../../domain/shared/utils';
import { buildBookId } from '../../../../../domain/shelf/value-objects/__tests__/shelf.fixtures';
import { UnitFolder } from '../../../../../domain/unit/value-objects';
import {
  buildBook,
  buildBookAt,
  buildDeclaration,
  buildRefusal,
  createFakeBooks,
  fakeLibrary,
  markLibrary,
} from '../../../__tests__/books.fixtures';
import { InputProblemCode, InputStatus } from '../../../shared/parse-chapters';
import {
  createCheckIsExcluded,
  createListMissingBooks,
  createListUnitFiles,
  createParseProjectAndLibrary,
} from '../list-unit-files.use-case';

const listUnitFiles = createListUnitFiles(fakeLibrary.ports);

const parseProjectAndLibrary = createParseProjectAndLibrary(fakeLibrary.ports);

const buildFolder = (text: string): UnitFolder =>
  requireDefined(UnitFolder.read(text), 'a fixture folder is relative');

interface Declared<TFolder> {
  readonly folder: TFolder;
  readonly library: readonly BookFiles[];
  readonly text: string;
}

const buildDeclared = <TFolder extends string>(
  folder: TFolder,
  text: string,
  ...library: readonly BookFiles[]
): Declared<TFolder> => ({
  folder,
  library,
  text,
});

describe('createListUnitFiles', () => {
  it('should write each unit whose declaration it reads, by its folder, and leave out one it cannot read', () => {
    // Act
    const answer = listUnitFiles({
      declarations: [
        buildDeclared(buildFolder('apps/bad'), buildDeclaration('bad').text, buildBook('corp')),
        buildDeclared(
          buildFolder(''),
          buildDeclaration('python').text,
          buildBook('corp'),
          buildBook('std'),
        ),
      ],
      programPath: 'vendor/program',
    });

    // Assert
    expect(answer).toStrictEqual({
      units: [
        {
          declined: [],
          files: [],
          findings: [],
          folder: '',
        },
      ],
    });
  });
});

describe('createListUnitFiles, each unit over its own library', () => {
  const presetBooks = createFakeBooks(
    {
      std: stdPresetFiles,
    },
    {
      'ruff-at': buildDecodedDeclaration(
        '{ books: ["./node_modules/std:code"], chapters: [ruff] }',
      ),
    },
  );

  it('should write a unit from the books found at the paths it names, and nothing from a library it lacks', () => {
    // Act
    const answer = createListUnitFiles(presetBooks.ports)({
      declarations: [
        buildDeclared(
          buildFolder(''),
          buildDeclaration('ruff-at').text,
          buildBookAt('std', presetBooks),
        ),
        buildDeclared(buildFolder('bare'), buildDeclaration('ruff-at').text),
      ],
      programPath: 'vendor/program',
    });

    // Assert
    expect(answer.units.map((unit) => `${unit.folder}: ${unit.files.length > 0}`)).toStrictEqual([
      ': true',
      'bare: false',
    ]);
  });
});

describe('createParseProjectAndLibrary', () => {
  it("should parse a project's folders into units", () => {
    // Act
    const parsed = parseProjectAndLibrary({
      declarations: [
        buildDeclared('', 'root'),
        buildDeclared('apps/a', 'a', buildBook('corp')),
      ],
      programPath: 'vendor/program',
    });

    // Assert
    expect(parsed).toStrictEqual({
      input: {
        declarations: [
          buildDeclared(buildFolder(''), 'root'),
          buildDeclared(buildFolder('apps/a'), 'a', buildBook('corp')),
        ],
        programPath: 'vendor/program',
      },
      status: InputStatus.Parsed,
    });
  });

  it('should leave out a declaration under the exclude of a unit that holds it, as no unit', () => {
    // Act
    const parsed = createParseProjectAndLibrary(markLibrary.ports)({
      declarations: [
        buildDeclared('vendor/lib', 'lib'),
        buildDeclared('', buildDeclaration('python').text),
      ],
      programPath: 'vendor/program',
    });

    // Assert
    expect(parsed).toStrictEqual({
      input: {
        declarations: [
          buildDeclared(buildFolder(''), buildDeclaration('python').text),
        ],
        programPath: 'vendor/program',
      },
      status: InputStatus.Parsed,
    });
  });

  it.each<{
    readonly condition: string;
    readonly folders: readonly string[];
    readonly path: string;
    readonly problem: InputProblemCode;
  }>([
    {
      condition: 'a folder is not relative to the root',
      folders: [
        '',
        '../a',
      ],
      path: 'declarations[2].folder',
      problem: InputProblemCode.FolderNotRelative,
    },
    {
      condition: 'a folder is given twice',
      folders: [
        '',
        'a',
        'a',
      ],
      path: 'declarations[3].folder',
      problem: InputProblemCode.FolderTwice,
    },
    {
      condition: 'no unit lies at the root',
      folders: [
        'a',
      ],
      path: 'declarations',
      problem: InputProblemCode.RootUnitMissing,
    },
  ])('should refuse a project when $condition', ({ folders, path, problem }) => {
    // Act
    const parsed = parseProjectAndLibrary({
      declarations: folders.map((folder) => buildDeclared(folder, '')),
      programPath: 'vendor/program',
    });

    // Assert
    expect(parsed).toStrictEqual(buildRefusal(path, problem));
  });
});

describe('createCheckIsExcluded', () => {
  it.each<{
    readonly condition: string;
    readonly isUnder: boolean;
    readonly path: string;
  }>([
    {
      condition: "when the root's exclude holds it",
      isUnder: true,
      path: 'vendor/lib/.droneey/constitution/presets.gen/biome.jsonc',
    },
    {
      condition: 'when no exclude holds it',
      isUnder: false,
      path: 'apps/a/.droneey/constitution/presets.gen/biome.jsonc',
    },
  ])('should answer $isUnder $condition', ({ isUnder, path }) => {
    // Act
    const answer = createCheckIsExcluded(markLibrary.ports)({
      declarations: [
        {
          folder: buildFolder(''),
          text: buildDeclaration('python').text,
        },
        {
          folder: buildFolder('apps/a'),
          text: buildDeclaration('bad').text,
        },
      ],
      path,
    });

    // Assert
    expect(answer).toBe(isUnder);
  });
});

describe('createListMissingBooks', () => {
  it.each<{
    readonly condition: string;
    readonly declaration: string;
    readonly ids: readonly string[];
    readonly library: readonly BookFiles[];
    readonly paths: readonly string[];
  }>([
    {
      condition: 'that a found book requires',
      declaration: 'bare',
      ids: [
        'std',
      ],
      library: [
        buildBook('corp'),
      ],
      paths: [],
    },
    {
      condition: 'that the unit lists, each once in code-point order',
      declaration: 'python',
      ids: [
        'corp',
        'std',
      ],
      library: [],
      paths: [],
    },
    {
      condition: 'that the unit lists out of code-point order, in code-point order',
      declaration: 'listed',
      ids: [
        'corp',
        'std',
      ],
      library: [],
      paths: [],
    },
    {
      condition: 'and each path no book was found at, each once in code-point order',
      declaration: 'found',
      ids: [
        'std',
      ],
      library: [],
      paths: [
        './node_modules/corp',
        './node_modules/std',
        './vendor/nope',
      ],
    },
    {
      condition: 'that a book found at a path requires, and no path a book was found at',
      declaration: 'found',
      ids: [
        'std',
      ],
      library: [
        buildBookAt('corp'),
      ],
      paths: [
        './node_modules/std',
        './vendor/nope',
      ],
    },
    {
      condition: 'of none for a declaration it cannot read',
      declaration: 'bad',
      ids: [],
      library: [],
      paths: [],
    },
  ])('should list each book $condition', ({ declaration, ids, library, paths }) => {
    // Act
    const answer = createListMissingBooks(fakeLibrary.ports)({
      declaration: buildDeclaration(declaration),
      library,
    });

    // Assert
    expect(answer).toStrictEqual({
      ids: ids.map(buildBookId),
      paths,
    });
  });
});
