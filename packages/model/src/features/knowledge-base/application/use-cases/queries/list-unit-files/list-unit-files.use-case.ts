import type { BookFiles } from '../../../../domain/book/value-objects';
import { listAbsentBooks, readDeclaration } from '../../../../domain/declaration/services';
import type { UnitFiles } from '../../../../domain/preset/services';
import { listUnitFiles } from '../../../../domain/preset/services';
import { compareCodePoints } from '../../../../domain/shared/utils';
import type { BookId } from '../../../../domain/shelf/value-objects';
import type { UnitData } from '../../../../domain/unit/services';
import { checkIsUnderData, listUnits } from '../../../../domain/unit/services';
import { UnitFolder } from '../../../../domain/unit/value-objects';
import type { InputProblem, ParsedInput } from '../../shared/parse-chapters';
import { InputProblemCode } from '../../shared/parse-chapters';
import type { ReadingDependencies } from '../read-book';
import { createReadBook } from '../read-book';

/** A unit as its caller found it: its folder from the project's root, `''` for the root, and its `constitution.yaml`. */
interface UnitDeclaration {
  readonly folder: UnitFolder;
  readonly text: string;
}

/** A project's units, the books they may list, and where the program lies (`${constitution.path}`). */
interface ProjectAndLibrary {
  readonly declarations: readonly UnitDeclaration[];
  readonly library: readonly BookFiles[];
  readonly programPath: string;
}

/** A project as its caller writes it, before {@link parseProjectAndLibrary}: each unit's folder unparsed. */
interface UnvalidatedProjectAndLibrary {
  readonly declarations: readonly {
    readonly folder: string;
    readonly text: string;
  }[];
  readonly library: readonly BookFiles[];
  readonly programPath: string;
}

/** A project's declarations, and a path from its root. */
interface DataQuestion {
  readonly declarations: readonly UnitDeclaration[];
  readonly path: string;
}

const readUnits = (
  ports: ReadingDependencies,
  declarations: readonly UnitDeclaration[],
): readonly UnitData[] =>
  listUnits(
    declarations.map(({ folder, text }) => ({
      // Stryker disable next-line ArrayDeclaration: the mutant's one glob names a path no project's file lies at
      data: readDeclaration(folder, ports.yamlReader.read(text)).record?.data ?? [],
      folder,
    })),
  );

/**
 * Parses a project into its units, refusing it with each folder that is not relative to the project's root, each
 * folder given twice, and a project with no root unit, since the project's root is always one. A declaration under
 * the `data` of a unit that holds it is no unit and is left out.
 */
const createParseProjectAndLibrary =
  (ports: ReadingDependencies) =>
  (unvalidated: UnvalidatedProjectAndLibrary): ParsedInput<ProjectAndLibrary> => {
    const folders = unvalidated.declarations.map(({ folder }) => folder);
    const declarations = unvalidated.declarations.flatMap(({ folder, text }) => {
      const read = UnitFolder.read(folder);

      // Stryker disable next-line ConditionalExpression: a folder that reads as none refuses the project below
      return read === undefined
        ? // Stryker disable next-line ArrayDeclaration: a folder that reads as none refuses the project below
          []
        : [
            {
              folder: read,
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
        isParsed: false,
        problems,
      };
    }

    const units = new Set(readUnits(ports, declarations).map(({ folder }) => folder));

    return {
      input: {
        declarations: declarations.filter(({ folder }) => units.has(folder)),
        library: unvalidated.library,
        programPath: unvalidated.programPath,
      },
      isParsed: true,
    };
  };

/**
 * Lists what every unit of a project writes: for each unit, by its folder, each file its applying bases and entries
 * write, with its key, its format and what it holds as a tree no format shapes, and the clashes their merge meets
 * and the place findings of their joins in that unit, and as `declined` those files as they would be with every `off`
 * override lifted in every unit. A unit whose declaration cannot be read writes nothing.
 */
const createListUnitFiles =
  (ports: ReadingDependencies) =>
  (input: ProjectAndLibrary): UnitFiles =>
    listUnitFiles({
      library: input.library.map(createReadBook(ports)),
      programPath: input.programPath,
      units: input.declarations.map(({ folder, text }) => ({
        folder,
        record: readDeclaration(folder, ports.yamlReader.read(text)).record,
      })),
    });

/**
 * Checks whether a path from a project's root lies under the `data` of a unit that holds it, read as a file's path, so
 * the rules leave it out; a declaration under such `data` is no unit, so its own `data` leaves nothing out.
 */
const createCheckIsUnderData =
  (ports: ReadingDependencies) =>
  (input: DataQuestion): boolean =>
    checkIsUnderData(readUnits(ports, input.declarations), input.path);

/**
 * Lists the books a project's units list, or that the books they reach require, that its library lacks, each once by
 * name, in code-point order; a unit whose declaration cannot be read lists none.
 */
const createListMissingBooks =
  (ports: ReadingDependencies) =>
  (input: Pick<ProjectAndLibrary, 'declarations' | 'library'>): readonly BookId[] => {
    const library = input.library.map(createReadBook(ports));

    return [
      ...new Set(
        input.declarations.flatMap(({ folder, text }) => {
          const { record } = readDeclaration(folder, ports.yamlReader.read(text));

          return record === undefined ? [] : listAbsentBooks(record, library);
        }),
      ),
    ].sort(compareCodePoints);
  };

export type { DataQuestion, ProjectAndLibrary, UnitDeclaration, UnvalidatedProjectAndLibrary };
export {
  createCheckIsUnderData,
  createListMissingBooks,
  createListUnitFiles,
  createParseProjectAndLibrary,
};
