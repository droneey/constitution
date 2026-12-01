import { describe, expect, it } from 'bun:test';

import type { BookFiles } from '../../../../../domain/book/value-objects';
import { buildMap } from '../../../../../domain/book/value-objects/__tests__/read-book.fixtures';
import { stdPresetFiles } from '../../../../../domain/preset/services/__tests__/unit-files.fixtures';
import { requireDefined } from '../../../../../domain/shared/utils';
import { buildBookId } from '../../../../../domain/shelf/value-objects/__tests__/shelf.fixtures';
import { UnitFolder } from '../../../../../domain/unit/value-objects';
import {
  buildBook,
  buildBookAt,
  buildDeclaration,
  createFakeBooks,
  fakeLibrary,
  markLibrary,
  requireBook,
} from '../../../__tests__/books.fixtures';
import type { InputProblem } from '../../../shared/parse-chapters';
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

describe('createListUnitFiles', () => {
  it('should write each unit whose declaration it reads, by its folder, and leave out one it cannot read', () => {
    // Act
    const answer = listUnitFiles({
      declarations: [
        {
          folder: buildFolder('apps/bad'),
          library: [
            buildBook('corp'),
          ],
          text: buildDeclaration('bad').text,
        },
        {
          folder: buildFolder(''),
          library: [
            buildBook('corp'),
            buildBook('std'),
          ],
          text: buildDeclaration('python').text,
        },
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
      'ruff-at': {
        yaml: buildMap({
          books: [
            './node_modules/std:code',
          ],
          chapters: [
            'ruff',
          ],
          exclude: [],
          overrides: [],
        }),
      },
    },
  );

  it('should write a unit from the books found at the paths it names, and nothing from a library it lacks', () => {
    // Act
    const answer = createListUnitFiles(presetBooks.ports)({
      declarations: [
        {
          folder: buildFolder(''),
          library: [
            {
              ...requireBook(presetBooks, 'std'),
              name: './node_modules/std',
            },
          ],
          text: buildDeclaration('ruff-at').text,
        },
        {
          folder: buildFolder('bare'),
          library: [],
          text: buildDeclaration('ruff-at').text,
        },
      ],
      programPath: 'vendor/program',
    });

    // Assert
    expect(
      answer.units.map((unit) => ({
        folder: unit.folder,
        isWriting: unit.files.length > 0,
      })),
    ).toStrictEqual([
      {
        folder: '',
        isWriting: true,
      },
      {
        folder: 'bare',
        isWriting: false,
      },
    ]);
  });
});

describe('createParseProjectAndLibrary', () => {
  it("should parse a project's folders into units", () => {
    // Act
    const parsed = parseProjectAndLibrary({
      declarations: [
        {
          folder: '',
          library: [],
          text: 'root',
        },
        {
          folder: 'apps/a',
          library: [
            buildBook('corp'),
          ],
          text: 'a',
        },
      ],
      programPath: 'vendor/program',
    });

    // Assert
    expect(parsed).toStrictEqual({
      input: {
        declarations: [
          {
            folder: buildFolder(''),
            library: [],
            text: 'root',
          },
          {
            folder: buildFolder('apps/a'),
            library: [
              buildBook('corp'),
            ],
            text: 'a',
          },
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
        {
          folder: 'vendor/lib',
          library: [],
          text: 'lib',
        },
        {
          folder: '',
          library: [],
          text: buildDeclaration('python').text,
        },
      ],
      programPath: 'vendor/program',
    });

    // Assert
    expect(parsed).toStrictEqual({
      input: {
        declarations: [
          {
            folder: buildFolder(''),
            library: [],
            text: buildDeclaration('python').text,
          },
        ],
        programPath: 'vendor/program',
      },
      status: InputStatus.Parsed,
    });
  });

  it.each<{
    readonly condition: string;
    readonly folders: readonly string[];
    readonly problems: readonly InputProblem[];
  }>([
    {
      condition: 'when a folder is not relative to the root',
      folders: [
        '',
        '../a',
      ],
      problems: [
        {
          path: 'declarations[2].folder',
          problem: InputProblemCode.FolderNotRelative,
        },
      ],
    },
    {
      condition: 'when a folder is given twice',
      folders: [
        '',
        'a',
        'a',
      ],
      problems: [
        {
          path: 'declarations[3].folder',
          problem: InputProblemCode.FolderTwice,
        },
      ],
    },
    {
      condition: 'when no unit lies at the root',
      folders: [
        'a',
      ],
      problems: [
        {
          path: 'declarations',
          problem: InputProblemCode.RootUnitMissing,
        },
      ],
    },
  ])('should refuse a project $condition', ({ folders, problems }) => {
    // Act
    const parsed = parseProjectAndLibrary({
      declarations: folders.map((folder) => ({
        folder,
        library: [],
        text: '',
      })),
      programPath: 'vendor/program',
    });

    // Assert
    expect(parsed).toStrictEqual({
      status: InputStatus.Refused,
      problems,
    });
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
        buildBookAt('corp', './node_modules/corp'),
      ],
      paths: [
        './node_modules/std',
        './vendor/nope',
      ],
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

  it('should list none for a declaration it cannot read', () => {
    // Act
    const answer = createListMissingBooks(fakeLibrary.ports)({
      declaration: buildDeclaration('bad'),
      library: [],
    });

    // Assert
    expect(answer).toStrictEqual({
      ids: [],
      paths: [],
    });
  });
});
