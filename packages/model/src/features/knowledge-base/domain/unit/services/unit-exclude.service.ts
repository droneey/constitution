import type { GlobList } from '../../place/value-objects';
import { decideGlobList } from '../../place/value-objects';
import { UnitFolder } from '../value-objects';

interface UnitExclude {
  readonly exclude: GlobList;
  readonly folder: UnitFolder;
}

const DECLARATION_FILE = 'constitution.yaml';

const checkIsExcluded = (units: readonly UnitExclude[], path: string): boolean =>
  units.some(
    (unit) =>
      UnitFolder.checkHolds(unit.folder, path) &&
      decideGlobList(unit.exclude, UnitFolder.writeFrom(unit.folder, path)).isMarked,
  );

// Why: a declaration under an enclosing unit's `exclude` is no unit,
// so its own `exclude` leaves nothing out; a holder's folder is shorter than the folders it holds,
// so each holder is decided before them, the root first and alone.
const listUnits = (declarations: readonly UnitExclude[]): readonly UnitExclude[] => {
  const units = new Set<UnitExclude>();

  for (const each of declarations.toSorted((a, b) => a.folder.length - b.folder.length)) {
    if (
      !checkIsExcluded(
        [
          ...units,
        ],
        `${each.folder}/${DECLARATION_FILE}`,
      )
    ) {
      units.add(each);
    }
  }

  return declarations.filter((each) => units.has(each));
};

export type { UnitExclude };
export { checkIsExcluded, listUnits };
