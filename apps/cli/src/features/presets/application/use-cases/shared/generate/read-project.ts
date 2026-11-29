import type {
  BookFiles,
  CheckFindings,
  Finding,
  ProjectAndLibrary,
  UnitDeclaration,
  UnitFiles,
} from '@droneey/constitution-model';

import {
  DeclarationFiles,
  Failure,
  FailureKind,
  Refusal,
  RefusalCode,
} from '../../../../domain/generation/value-objects';
import type { ProjectPath } from '../../../../domain/shared/value-objects';
import type { ModelQueries, ProjectFiles, VersionControl } from '../../../contracts';
import type { CallContext } from './outcome';
import { Outcome } from './outcome';

/** Where the program lies in every unit, `${constitution.path}` (CLI-PRESETS-DESIGN §1 #8). */
const PROGRAM_PATH = '.droneey/constitution/vendor/program';

/** The ports reading a project needs. */
interface ReadingDependencies {
  readonly modelQueries: ModelQueries;
  readonly projectFiles: ProjectFiles;
  readonly versionControl: VersionControl;
}

/** A project as the model reads it: its units and library, what they write, the declarations' notes, and its files. */
interface ProjectRead {
  readonly files: readonly ProjectPath[];
  readonly input: ProjectAndLibrary;
  readonly notes: readonly Finding[];
  readonly unitFiles: UnitFiles;
}

interface Reading {
  readonly context: CallContext;
  readonly dependencies: ReadingDependencies;
}

const readDeclarations = (
  { context, dependencies }: Reading,
  files: readonly ProjectPath[],
): readonly {
  readonly folder: string;
  readonly text: string;
}[] =>
  DeclarationFiles.list(files).flatMap(({ folder, path }) => {
    const text = dependencies.projectFiles.readText(context.project, path);

    return text === undefined
      ? []
      : [
          {
            folder,
            text,
          },
        ];
  });

/** The books read so far, and every name asked for. */
interface Library {
  readonly asked: ReadonlySet<string>;
  readonly books: readonly BookFiles[];
}

// Why: a book a declared book requires is declared too, so the books are read until the library lacks none (§1 #8);
// a name asked for twice is one no folder holds under that name.
const readLibrary = (
  reading: Reading,
  declarations: readonly UnitDeclaration[],
  library: Library = {
    asked: new Set(),
    books: [],
  },
): Outcome<readonly BookFiles[]> => {
  const { context, dependencies } = reading;
  const missing = dependencies.modelQueries.listMissingBooks({
    declarations,
    library: library.books,
  });
  const found = missing.map((name) => dependencies.projectFiles.findBook(context.project, name));
  const absent = missing.filter(
    (name, index) => found[index] === undefined || library.asked.has(name),
  );

  if (missing.length === 0) {
    return Outcome.done(library.books);
  }

  if (absent.length > 0) {
    return Outcome.failed(Failure.refused(Refusal.of(RefusalCode.BookNotFound, absent)));
  }

  return readLibrary(reading, declarations, {
    asked: new Set([
      ...library.asked,
      ...missing,
    ]),
    books: [
      ...library.books,
      ...found.filter((book) => book !== undefined),
    ],
  });
};

const checkUnits = (
  dependencies: ReadingDependencies,
  input: ProjectAndLibrary,
): readonly CheckFindings[] =>
  input.declarations.map(({ folder, text }) =>
    dependencies.modelQueries.checkDeclaration({
      declaration: {
        name: DeclarationFiles.nameOf(folder),
        text,
      },
      library: input.library,
    }),
  );

/**
 * Reads a project as the model takes it: the declarations git lists, the units the model keeps, every declared book,
 * the declarations checked, and what each unit writes; any failing finding refuses the whole project (§1 #2).
 */
const readProject = (
  dependencies: ReadingDependencies,
  context: CallContext,
): Outcome<ProjectRead> => {
  const reading = {
    context,
    dependencies,
  };
  const files = dependencies.versionControl.listFiles(context.project);

  if (files === undefined) {
    return Outcome.failed({
      kind: FailureKind.NoRepository,
    });
  }

  const declarations = readDeclarations(reading, files);

  if (!declarations.some(({ folder }) => folder === '')) {
    return Outcome.failed({
      kind: FailureKind.NoProject,
    });
  }

  const parsed = dependencies.modelQueries.parseProjectAndLibrary({
    declarations,
    library: [],
    programPath: PROGRAM_PATH,
  });

  if (!parsed.isParsed) {
    return Outcome.failed({
      kind: FailureKind.InputRefused,
      problems: parsed.problems,
    });
  }

  const library = readLibrary(reading, parsed.input.declarations);

  if (!library.isDone) {
    return library;
  }

  const input = {
    ...parsed.input,
    library: library.value,
  };
  const checked = checkUnits(dependencies, input);
  const unitFiles = dependencies.modelQueries.listUnitFiles(input);
  const findings = [
    ...checked.flatMap((check) => check.findings),
    ...unitFiles.units.flatMap((unit) => unit.findings),
  ];

  return findings.length > 0
    ? Outcome.failed(Failure.refused(Refusal.ofFindings(findings)))
    : Outcome.done({
        files,
        input,
        notes: checked.flatMap((check) => check.notes),
        unitFiles,
      });
};

export type { ProjectRead, ReadingDependencies };
export { readProject };
