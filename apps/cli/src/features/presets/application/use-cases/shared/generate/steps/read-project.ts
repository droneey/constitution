import type { Finding, ProjectAndLibrary, UnitFiles } from '@droneey/constitution-model';

import type { ProjectPath } from '../../../../../domain/shared/value-objects';
import { Refusal } from '../../../../../domain/shared/value-objects';
import { Outcome, OutcomeStatus } from '../../outcome';
import type { Reading } from '../../read-units';
import { listUnreadable, readUnit, readUnits } from '../../read-units';

interface ProjectRead {
  readonly files: readonly ProjectPath[];
  readonly input: ProjectAndLibrary;
  readonly notes: readonly Finding[];
  readonly unitFiles: UnitFiles;
}

// Why: a write needs every declaration whole, so one refusal names all that is wrong with any.
const readProject = (reading: Reading): Outcome<ProjectRead> => {
  const units = readUnits(reading);

  if (units.status !== OutcomeStatus.Done) {
    return units;
  }

  const read = units.value.input.declarations.map((declaration) => ({
    ...readUnit(reading, declaration),
    declaration,
  }));
  const input = {
    ...units.value.input,
    declarations: read.map(({ books, declaration }) => ({
      ...declaration,
      library: books,
    })),
  };
  const unitFiles = reading.dependencies.modelQueries.listUnitFiles(input);
  const incomplete = new Set<string>(
    read.filter(({ absent }) => absent.length > 0).map(({ declaration }) => declaration.folder),
  );
  const refusal = Refusal.createFromDeclarations({
    absent: read.flatMap(({ absent }) => absent),
    findings: [
      ...read.flatMap(({ checked }) => checked.findings),
      ...unitFiles.units
        .filter(({ folder }) => !incomplete.has(folder))
        .flatMap(({ findings }) => findings),
    ],
    unreadable: listUnreadable(reading, units.value),
  });

  return refusal === undefined
    ? Outcome.createDone({
        files: units.value.files,
        input,
        notes: read.flatMap(({ checked }) => checked.notes),
        unitFiles,
      })
    : Outcome.createRefused(refusal);
};

export type { ProjectRead };
export { readProject };
