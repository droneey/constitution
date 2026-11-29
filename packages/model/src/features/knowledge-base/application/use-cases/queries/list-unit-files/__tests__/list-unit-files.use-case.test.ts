import { describe, expect, it } from 'bun:test';

import { requireDefined } from '../../../../../domain/shared/utils';
import { bookIdOf } from '../../../../../domain/shelf/value-objects/__tests__/shelf.fixtures';
import { UnitFolder } from '../../../../../domain/unit/value-objects';
import { bookOf, declarationOf, fakeLibrary, markLibrary } from '../../../__tests__/books.fixtures';
import type { InputProblem } from '../../../shared/parse-chapters';
import { InputProblemCode } from '../../../shared/parse-chapters';
import {
  createCheckIsUnderData,
  createListMissingBooks,
  createListUnitFiles,
  createParseProjectAndLibrary,
} from '../list-unit-files.use-case';

const listUnitFiles = createListUnitFiles(fakeLibrary.ports);

const parseProjectAndLibrary = createParseProjectAndLibrary(fakeLibrary.ports);

const folderOf = (text: string): UnitFolder =>
  requireDefined(UnitFolder.read(text), 'a fixture folder is relative');

describe('createListUnitFiles', () => {
  it('should write each unit whose declaration it reads, by its folder, and leave out one it cannot read', () => {
    // Act
    const answer = listUnitFiles({
      declarations: [
        {
          folder: folderOf('apps/bad'),
          text: declarationOf('bad').text,
        },
        {
          folder: folderOf(''),
          text: declarationOf('python').text,
        },
      ],
      library: [
        bookOf('corp'),
        bookOf('std'),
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

describe('createParseProjectAndLibrary', () => {
  it("should parse a project's folders into units", () => {
    // Act
    const parsed = parseProjectAndLibrary({
      declarations: [
        {
          folder: '',
          text: 'root',
        },
        {
          folder: 'apps/a',
          text: 'a',
        },
      ],
      library: [],
      programPath: 'vendor/program',
    });

    // Assert
    expect(parsed).toStrictEqual({
      input: {
        declarations: [
          {
            folder: folderOf(''),
            text: 'root',
          },
          {
            folder: folderOf('apps/a'),
            text: 'a',
          },
        ],
        library: [],
        programPath: 'vendor/program',
      },
      isParsed: true,
    });
  });

  it('should leave out a declaration under the data of a unit that holds it, as no unit', () => {
    // Act
    const parsed = createParseProjectAndLibrary(markLibrary.ports)({
      declarations: [
        {
          folder: 'vendor/lib',
          text: 'lib',
        },
        {
          folder: '',
          text: declarationOf('python').text,
        },
      ],
      library: [],
      programPath: 'vendor/program',
    });

    // Assert
    expect(parsed).toStrictEqual({
      input: {
        declarations: [
          {
            folder: folderOf(''),
            text: declarationOf('python').text,
          },
        ],
        library: [],
        programPath: 'vendor/program',
      },
      isParsed: true,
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
        text: '',
      })),
      library: [],
      programPath: 'vendor/program',
    });

    // Assert
    expect(parsed).toStrictEqual({
      isParsed: false,
      problems,
    });
  });
});

describe('createCheckIsUnderData', () => {
  it.each<{
    readonly condition: string;
    readonly isUnder: boolean;
    readonly path: string;
  }>([
    {
      condition: "when the root's data holds it",
      isUnder: true,
      path: 'vendor/lib/.droneey/constitution/presets.gen/biome.jsonc',
    },
    {
      condition: 'when no data holds it',
      isUnder: false,
      path: 'apps/a/.droneey/constitution/presets.gen/biome.jsonc',
    },
  ])('should answer $isUnder $condition', ({ isUnder, path }) => {
    // Act
    const answer = createCheckIsUnderData(markLibrary.ports)({
      declarations: [
        {
          folder: folderOf(''),
          text: declarationOf('python').text,
        },
        {
          folder: folderOf('apps/a'),
          text: declarationOf('bad').text,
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
    readonly library: readonly string[];
    readonly missing: readonly string[];
  }>([
    {
      condition: 'that a found book requires',
      declaration: 'bare',
      library: [
        'corp',
      ],
      missing: [
        'std',
      ],
    },
    {
      condition: 'that the units list, each once in code-point order',
      declaration: 'python',
      library: [],
      missing: [
        'corp',
        'std',
      ],
    },
    {
      condition: 'that the units list out of code-point order, in code-point order',
      declaration: 'listed',
      library: [],
      missing: [
        'corp',
        'std',
      ],
    },
  ])(
    'should list each book $condition, and none for a declaration it cannot read',
    ({ declaration, library, missing }) => {
      // Act
      const answer = createListMissingBooks(fakeLibrary.ports)({
        declarations: [
          {
            folder: folderOf(''),
            text: declarationOf(declaration).text,
          },
          {
            folder: folderOf('apps/bad'),
            text: declarationOf('bad').text,
          },
        ],
        library: library.map(bookOf),
      });

      // Assert
      expect(answer).toStrictEqual(missing.map(bookIdOf));
    },
  );
});
