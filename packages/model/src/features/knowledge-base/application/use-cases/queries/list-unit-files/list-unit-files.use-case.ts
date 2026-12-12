import type { BookFiles } from '../../../../domain/book/value-objects';
import { listAbsentBooks, readDeclaration } from '../../../../domain/declaration/services';
import type { UnitFiles } from '../../../../domain/preset/services';
import { listUnitFiles } from '../../../../domain/preset/services';
import { compareCodePoints } from '../../../../domain/shared/utils';
import type { BookId } from '../../../../domain/shelf/value-objects';
import { BookItem } from '../../../../domain/shelf/value-objects';
import type { UnitExclude } from '../../../../domain/unit/services';
import { checkIsExcluded, listUnits } from '../../../../domain/unit/services';
import { UnitFolder } from '../../../../domain/unit/value-objects';
import type { InputProblem, ParsedInput } from '../../shared/parse-chapters';
import { InputProblemCode, InputStatus } from '../../shared/parse-chapters';
import { createReadUnitBooks } from '../../shared/read-unit-books';
import type { DeclarationAndLibrary } from '../check-declaration';
import type { ReadingDependencies } from '../read-book';

/**
 * A unit as its caller found it: its folder from the project's root,
 * `''` for the root, its `constitution.yaml`, and its library: the books its `books` may name,
 * found from its own folder, each by its id or by the path it names.
 */
interface UnitDeclaration {
  readonly folder: UnitFolder;
  readonly library: readonly BookFiles[];
  readonly text: string;
}

/**
 * A project's units, each with its library, and where the program lies (`${constitution.path}`).
 */
interface ProjectAndLibrary {
  readonly declarations: readonly UnitDeclaration[];
  readonly programPath: string;
}

/**
 * A project as its caller writes it, before {@link parseProjectAndLibrary}:
 * each unit's folder unparsed.
 */
interface UnvalidatedProjectAndLibrary {
  readonly declarations: readonly {
    readonly folder: string;
    readonly library: readonly BookFiles[];
    readonly text: string;
  }[];
  readonly programPath: string;
}

type UnitText = Pick<UnitDeclaration, 'folder' | 'text'>;

/** A project's declarations, and a path from its root. */
interface ExcludeQuestion {
  readonly declarations: readonly UnitText[];
  readonly path: string;
}

/**
 * What a unit's library lacks: the paths its `books` names that no book of it was found at,
 * and the ids its books, or the books they reach, require that no book of it gives,
 * each once, in code-point order.
 */
interface MissingBooks {
  readonly ids: readonly BookId[];
  readonly paths: readonly string[];
}

const readUnits = (
  ports: ReadingDependencies,
  declarations: readonly UnitText[],
): readonly UnitExclude[] =>
  listUnits(
    declarations.map(({ folder, text }) => ({
      // Stryker disable next-line ArrayDeclaration: the mutant's one glob names a path no project's file lies at
      exclude: readDeclaration(folder, ports.yamlReader.read(text)).record?.exclude ?? [],
      folder,
    })),
  );

/**
 * Parses a project into its units,
 * refusing it with each folder that is not relative to the project's root, each folder given twice,
 * and a project with no root unit, since the project's root is always one.
 * A declaration under the `exclude` of a unit that holds it is no unit and is left out.
 */
const createParseProjectAndLibrary =
  (ports: ReadingDependencies) =>
  (unvalidated: UnvalidatedProjectAndLibrary): ParsedInput<ProjectAndLibrary> => {
    const folders = unvalidated.declarations.map(({ folder }) => folder);
    const declarations = unvalidated.declarations.flatMap(({ folder, library, text }) => {
      const read = UnitFolder.read(folder);

      // Stryker disable next-line ConditionalExpression: a folder that reads as none refuses the project below
      return read === undefined
        ? // Stryker disable next-line ArrayDeclaration: a folder that reads as none refuses the project below
          []
        : [
            {
              folder: read,
              library,
              text,
            },
          ];
    });
    const problems: readonly InputProblem[] = [
      ...folders.flatMap((folder, index) => {
        const path = `declarations[${index + 1}].folder`;

        if (UnitFolder.read(folder) === undefined) {
          return [
            {
              path,
              problem: InputProblemCode.FolderNotRelative,
            },
          ];
        }

        return folders.indexOf(folder) < index
          ? [
              {
                path,
                problem: InputProblemCode.FolderTwice,
              },
            ]
          : [];
      }),
      ...(folders.includes('')
        ? []
        : [
            {
              path: 'declarations',
              problem: InputProblemCode.RootUnitMissing,
            },
          ]),
    ];

    if (problems.length > 0) {
      return {
        status: InputStatus.Refused,
        problems,
      };
    }

    const units = new Set(readUnits(ports, declarations).map(({ folder }) => folder));

    return {
      input: {
        declarations: declarations.filter(({ folder }) => units.has(folder)),
        programPath: unvalidated.programPath,
      },
      status: InputStatus.Parsed,
    };
  };

/**
 * Lists what every unit of a project writes:
 * for each unit, by its folder, each file its applying bases and entries write, with its key,
 * its format and what it holds as a tree no format shapes,
 * and the clashes their merge meets and the place findings of their joins in that unit,
 * and as `declined` those files as they would be with every `off` override lifted in every unit.
 * A unit whose declaration cannot be read writes nothing.
 */
const createListUnitFiles =
  (ports: ReadingDependencies) =>
  (input: ProjectAndLibrary): UnitFiles =>
    listUnitFiles({
      programPath: input.programPath,
      units: input.declarations.map(({ folder, library, text }) => {
        const { record } = readDeclaration(folder, ports.yamlReader.read(text));
        const books =
          record === undefined ? undefined : createReadUnitBooks(ports)(record, library);

        return {
          folder,
          // Stryker disable next-line ArrayDeclaration: a unit whose declaration cannot be read writes nothing, whatever its library
          library: books?.library ?? [],
          record: books?.record,
        };
      }),
    });

/**
 * Checks whether a path from a project's root lies under the `exclude` of a unit that holds it,
 * read as a file's path, so the rules leave it out; a declaration under such `exclude` is no unit,
 * so its own `exclude` leaves nothing out.
 */
const createCheckIsExcluded =
  (ports: ReadingDependencies) =>
  (input: ExcludeQuestion): boolean =>
    checkIsExcluded(readUnits(ports, input.declarations), input.path);

/**
 * Lists what a unit's library lacks:
 * the paths its `books` names that no book of the library was found at,
 * and the ids its books, or the books they reach, require that no book of the library gives;
 * a declaration that cannot be read lacks none.
 */
const createListMissingBooks =
  (ports: ReadingDependencies) =>
  (input: DeclarationAndLibrary): MissingBooks => {
    const { record } = readDeclaration(
      input.declaration.name,
      ports.yamlReader.read(input.declaration.text),
    );

    if (record === undefined) {
      return {
        ids: [],
        paths: [],
      };
    }

    const books = createReadUnitBooks(ports)(record, input.library);

    return {
      ids: [
        ...listAbsentBooks(books.record, books.library),
      ].sort(compareCodePoints),
      paths: [
        ...new Set(books.record.books.filter(BookItem.checkIsPath).map(({ path }) => path)),
      ].sort(compareCodePoints),
    };
  };

export type {
  ExcludeQuestion,
  MissingBooks,
  ProjectAndLibrary,
  UnitDeclaration,
  UnvalidatedProjectAndLibrary,
};
export {
  createCheckIsExcluded,
  createListMissingBooks,
  createListUnitFiles,
  createParseProjectAndLibrary,
};
