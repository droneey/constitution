import type { Brand } from '../../shelf/value-objects';

/** A unit's folder, from the project's root: `''` for the root, else folders joined by `/`, never `.` or `..`. */
type UnitFolder = Brand<string, 'UnitFolder'>;

const checkIsUnitFolder = (text: string): text is UnitFolder =>
  text === '' ||
  text.split('/').every((folder) => folder !== '' && folder !== '.' && folder !== '..');

// Why: a unit holds a file of its own as it holds the units below it, so `held` is any path from the project's root.
const checkHolds = (holder: UnitFolder, held: string): boolean =>
  holder !== held && (holder === '' || held.startsWith(`${holder}/`));

const UnitFolder = {
  checkHolds,
  read: (text: string): UnitFolder | undefined => (checkIsUnitFolder(text) ? text : undefined),
  // Why: a unit names the units it holds from its own folder (MODEL, Presets, Units).
  writeFrom: (holder: UnitFolder, held: string): string =>
    holder === '' ? held : held.slice(holder.length + 1),
};

export { UnitFolder };
