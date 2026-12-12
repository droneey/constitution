import type {
  BookFiles,
  CheckFindings,
  DeclarationAndLibrary,
  Finding,
  ProjectAndLibrary,
  UnitDeclaration,
  UnitFiles,
  UnvalidatedProjectAndLibrary,
} from '@droneey/constitution-model';
import { InputStatus } from '@droneey/constitution-model';

import type { BookSearch as Search } from '../../../../../domain/generation/value-objects';
import {
  BookSearch,
  DeclarationFiles,
  Failure,
  FailureKind,
  Refusal,
  RefusalCode,
} from '../../../../../domain/generation/value-objects';
import type { ProjectFolder } from '../../../../../domain/shared/value-objects';
import { ProjectPath } from '../../../../../domain/shared/value-objects';
import type { ModelQueries, ProjectFiles, VersionControl } from '../../../../contracts';
import { Outcome, OutcomeStatus } from '../outcome';

// Why: the program lies in every unit at `${constitution.path}`.
const PROGRAM_PATH = '.droneey/constitution/vendor/program';

interface ReadingDependencies {
  readonly modelQueries: ModelQueries;
  readonly projectFiles: ProjectFiles;
  readonly versionControl: VersionControl;
}

interface ProjectRead {
  readonly files: readonly ProjectPath[];
  readonly input: ProjectAndLibrary;
  readonly notes: readonly Finding[];
  readonly unitFiles: UnitFiles;
}

interface Reading {
  readonly dependencies: ReadingDependencies;
  readonly project: ProjectFolder;
}

const readDeclarations = (
  { dependencies, project }: Reading,
  files: readonly ProjectPath[],
): UnvalidatedProjectAndLibrary['declarations'] =>
  DeclarationFiles.list(files).flatMap(({ folder, path }) => {
    const text = dependencies.projectFiles.readText(project, path);

    return text === undefined
      ? []
      : [
          {
            folder,
            // Why: a unit's library is read once its declaration is parsed, from its own folder.
            library: [],
            text,
          },
        ];
  });

interface UnitSearch {
  readonly declaration: DeclarationAndLibrary['declaration'];
  readonly unit: ProjectPath;
}

interface BookLookup {
  readonly folders: readonly ProjectPath[];
  readonly name: string;
}

const findBooks = (
  { dependencies, project }: Reading,
  lookups: readonly BookLookup[],
): ReadonlyMap<string, BookFiles> =>
  new Map(
    lookups.flatMap(({ folders, name }) => {
      const book = folders
        .map((folder) => dependencies.projectFiles.findBook(project, folder, name))
        .find((found) => found !== undefined);

      return book === undefined
        ? []
        : [
            [
              name,
              book,
            ],
          ];
    }),
  );

// Why: a unit's books are found from its own folder alone,
// by the paths its `books` names and the ids its books require,
// so no unit reads a book from another's folder.
// A path that holds no book is left to the model's check, which names it as the unit wrote it;
// an id no folder holds refuses the run.
const readUnitLibrary = (
  reading: Reading,
  { declaration, unit }: UnitSearch,
  search: Search = BookSearch.empty,
): Outcome<readonly BookFiles[]> => {
  const missing = reading.dependencies.modelQueries.listMissingBooks({
    declaration,
    library: search.books,
  });
  const paths = missing.paths.filter((path) => !search.asked.has(path));

  if (missing.ids.length === 0 && paths.length === 0) {
    return Outcome.createDone(search.books);
  }

  const found = findBooks(reading, [
    ...paths.map((path) => ({
      folders: [
        BookSearch.readPathFolder(unit, path),
      ],
      name: path,
    })),
    ...missing.ids.map((id) => ({
      folders: BookSearch.listIdFolders(unit, id),
      name: id,
    })),
  ]);
  const refusal = Refusal.createForPaths(
    RefusalCode.BookNotFound,
    BookSearch.listAbsent(search, {
      found,
      missing: missing.ids,
    }).map((id) => `${declaration.name}: ${id}`),
  );

  return refusal === undefined
    ? readUnitLibrary(
        reading,
        {
          declaration,
          unit,
        },
        BookSearch.add(search, found, [
          ...paths,
          ...missing.ids,
        ]),
      )
    : Outcome.createFailed(Failure.createRefused(refusal));
};

// Why: the first unit whose books cannot be found refuses the run, as a write needs every unit's.
const readLibraries = (
  reading: Reading,
  declarations: readonly UnitDeclaration[],
): Outcome<readonly UnitDeclaration[]> =>
  declarations.reduce<Outcome<readonly UnitDeclaration[]>>((read, each) => {
    if (read.status !== OutcomeStatus.Done) {
      return read;
    }

    const library = readUnitLibrary(reading, {
      declaration: {
        name: DeclarationFiles.buildName(each.folder),
        text: each.text,
      },
      unit: ProjectPath.require(each.folder),
    });

    return library.status === OutcomeStatus.Done
      ? Outcome.createDone([
          ...read.value,
          {
            ...each,
            library: library.value,
          },
        ])
      : library;
  }, Outcome.createDone([]));

const checkUnits = (
  dependencies: ReadingDependencies,
  declarations: readonly UnitDeclaration[],
): readonly CheckFindings[] =>
  declarations.map(({ folder, library, text }) =>
    dependencies.modelQueries.checkDeclaration({
      declaration: {
        name: DeclarationFiles.buildName(folder),
        text,
      },
      library,
    }),
  );

const readProject = (
  dependencies: ReadingDependencies,
  project: ProjectFolder,
): Outcome<ProjectRead> => {
  const reading = {
    dependencies,
    project,
  };
  const files = dependencies.versionControl.listFiles(project);

  if (files === undefined) {
    return Outcome.createFailed({
      kind: FailureKind.NoRepository,
    });
  }

  const declarations = readDeclarations(reading, files);

  if (!DeclarationFiles.checkHasRoot(declarations)) {
    return Outcome.createFailed({
      kind: FailureKind.NoProject,
    });
  }

  const parsed = dependencies.modelQueries.parseProjectAndLibrary({
    declarations,
    programPath: PROGRAM_PATH,
  });

  if (parsed.status === InputStatus.Refused) {
    return Outcome.createFailed({
      kind: FailureKind.InputRefused,
      problems: parsed.problems,
    });
  }

  const unread = Refusal.createFromRecordFindings(
    checkUnits(dependencies, parsed.input.declarations).flatMap((check) => check.findings),
  );

  if (unread !== undefined) {
    return Outcome.createFailed(Failure.createRefused(unread));
  }

  const libraries = readLibraries(reading, parsed.input.declarations);

  if (libraries.status !== OutcomeStatus.Done) {
    return libraries;
  }

  const input = {
    ...parsed.input,
    declarations: libraries.value,
  };
  const checked = checkUnits(dependencies, input.declarations);
  const unitFiles = dependencies.modelQueries.listUnitFiles(input);
  const refusal = Refusal.createFromFindings([
    ...checked.flatMap((check) => check.findings),
    ...unitFiles.units.flatMap((unit) => unit.findings),
  ]);

  return refusal === undefined
    ? Outcome.createDone({
        files,
        input,
        notes: checked.flatMap((check) => check.notes),
        unitFiles,
      })
    : Outcome.createFailed(Failure.createRefused(refusal));
};

export type { ProjectRead, ReadingDependencies };
export { readProject };
