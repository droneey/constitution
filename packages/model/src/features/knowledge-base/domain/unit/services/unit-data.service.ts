import { decideGlobList } from '../../place/value-objects';
import { UnitFolder } from '../value-objects';

/** A declaration by its folder, and the `data` it leaves out, as globs from that folder. */
interface UnitData {
  readonly data: readonly string[];
  readonly folder: UnitFolder;
}

const DECLARATION_FILE = 'constitution.yaml';

/** Whether a path from the project's root lies under the `data` of a unit that holds it, read as a file's path. */
const checkIsUnderData = (units: readonly UnitData[], path: string): boolean =>
  units.some(
    (unit) =>
      UnitFolder.checkHolds(unit.folder, path) &&
      decideGlobList(unit.data, UnitFolder.writeFrom(unit.folder, path)).isMarked,
  );

// Why: a declaration under an enclosing unit's `data` is no unit, so its own `data` leaves nothing out; a holder's
// folder is shorter than the folders it holds, so each holder is decided before them, the root first and alone
// (MODEL, Declaration).
const listUnits = (declarations: readonly UnitData[]): readonly UnitData[] => {
  const units = new Set<UnitData>();

  for (const each of [
    ...declarations,
  ].sort((a, b) => a.folder.length - b.folder.length)) {
    if (
      !checkIsUnderData(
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

export type { UnitData };
export { checkIsUnderData, listUnits };
