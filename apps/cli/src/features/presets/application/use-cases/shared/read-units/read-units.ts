import type { ProjectAndLibrary, UnvalidatedProjectAndLibrary } from '@droneey/constitution-model';
import { InputStatus } from '@droneey/constitution-model';

import { DeclarationFiles, FirstDeclaration } from '../../../../domain/declarations/value-objects';
import { PathKind } from '../../../../domain/generation/value-objects';
import type { ProjectPath } from '../../../../domain/shared/value-objects';
import { Refusal, RefusalCode } from '../../../../domain/shared/value-objects';
import { FailureKind, Outcome } from '../outcome';
import type { Reading } from './reading.types';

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
            // Stryker disable next-line ArrayDeclaration: a unit's library is read by its declaration, once it is parsed
            library: [],
            text,
          },
        ];
  });

// Why: a link or a folder reads as no text, so its unit would be left out in silence;
// git lists a file until its removal is staged, so an absent one declares nothing.
const checkIsUnreadable = ({ dependencies, project }: Reading, path: ProjectPath): boolean =>
  ![
    PathKind.Absent,
    PathKind.Blocked,
    PathKind.File,
  ].includes(dependencies.projectFiles.inspect(project, path).kind);

interface UnitsRead {
  readonly files: readonly ProjectPath[];
  readonly input: ProjectAndLibrary;
}

const listUnreadable = (
  reading: Reading,
  { files, input: { declarations } }: UnitsRead,
): readonly ProjectPath[] =>
  DeclarationFiles.list(files)
    .map(({ path }) => path)
    .filter(
      (path) =>
        checkIsUnreadable(reading, path) &&
        !reading.dependencies.modelQueries.checkIsExcluded({
          declarations,
          path,
        }),
    );

const readUnits = (reading: Reading): Outcome<UnitsRead> => {
  const files = reading.dependencies.versionControl.listFiles(reading.project);

  if (files === undefined) {
    return Outcome.createFailed({
      kind: FailureKind.NoRepository,
    });
  }

  const declarations = readDeclarations(reading, files);

  if (!DeclarationFiles.checkHasRoot(declarations)) {
    return files.includes(FirstDeclaration.path) &&
      checkIsUnreadable(reading, FirstDeclaration.path)
      ? Outcome.createRefused(
          Refusal.create(RefusalCode.RootFileUnreadable, [
            FirstDeclaration.path,
          ]),
        )
      : Outcome.createFailed({
          kind: FailureKind.NoProject,
        });
  }

  const parsed = reading.dependencies.modelQueries.parseProjectAndLibrary({
    declarations,
  });

  return parsed.status === InputStatus.Refused
    ? Outcome.createFailed({
        kind: FailureKind.InputRefused,
        problems: parsed.problems,
      })
    : Outcome.createDone({
        files,
        input: parsed.input,
      });
};

export { listUnreadable, readUnits };
