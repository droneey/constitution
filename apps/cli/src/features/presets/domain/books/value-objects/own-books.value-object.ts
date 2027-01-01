import { BOOK_FILE } from '@droneey/constitution-model';

import { ProjectPath } from '../../shared/value-objects';

const root = ProjectPath.require('');

interface OwnBook {
  readonly folder: ProjectPath;
  readonly record: ProjectPath;
  readonly unit: ProjectPath;
}

interface OwnQuestion {
  readonly files: readonly ProjectPath[];
  readonly units: readonly ProjectPath[];
}

const chooseNearer = (nearest: ProjectPath, unit: ProjectPath): ProjectPath =>
  // Stryker disable next-line EqualityOperator: two units that hold one folder never have paths of one length
  unit.length > nearest.length ? unit : nearest;

const findUnit = (folder: ProjectPath, units: readonly ProjectPath[]): ProjectPath =>
  units
    .filter(
      (unit) =>
        unit === folder ||
        ProjectPath.checkIsInside({
          folder: unit,
          path: folder,
        }),
    )
    .reduce(chooseNearer, root);

const list = ({ files, units }: OwnQuestion): readonly OwnBook[] =>
  ProjectPath.listNamed(files, BOOK_FILE)
    .toSorted((left, right) => ProjectPath.compare(left.folder, right.folder))
    .map(({ folder, path }) => ({
      folder,
      record: path,
      unit: findUnit(folder, units),
    }));

const OwnBooks = {
  list,
};

export type { OwnBook };
export { OwnBooks };
