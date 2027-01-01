import { describe, expect, it } from 'bun:test';

import type { BookFiles } from '../../../../../domain/book/value-objects';
import { buildDecodedDeclaration } from '../../../../../domain/declaration/value-objects/__tests__/declaration.fixtures';
import { stdPresetFiles } from '../../../../../domain/preset/services/__tests__/unit-files.fixtures';
import { requireDefined } from '../../../../../domain/shared/utils';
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
import { InputProblemCode, InputStatus } from '../../../shared/parsed-input';
import { createListUnitFiles, createParseProjectAndLibrary } from '../list-unit-files.use-case';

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
    });

    // Assert
    expect(parsed).toStrictEqual({
      input: {
        declarations: [
          buildDeclared(buildFolder(''), 'root'),
          buildDeclared(buildFolder('apps/a'), 'a', buildBook('corp')),
        ],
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
    });

    // Assert
    expect(parsed).toStrictEqual({
      input: {
        declarations: [
          buildDeclared(buildFolder(''), buildDeclaration('python').text),
        ],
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
    });

    // Assert
    expect(parsed).toStrictEqual(buildRefusal(path, problem));
  });
});
