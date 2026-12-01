import type { Brand } from '../../shelf/value-objects';

type UnitFolder = Brand<string, 'UnitFolder'>;

const checkIsUnitFolder = (text: string): text is UnitFolder =>
  text === '' ||
  text.split('/').every((folder) => folder !== '' && folder !== '.' && folder !== '..');

const checkHolds = (holder: UnitFolder, held: string): boolean =>
  holder !== held && (holder === '' || held.startsWith(`${holder}/`));

const UnitFolder = {
  checkHolds,
  read: (text: string): UnitFolder | undefined => (checkIsUnitFolder(text) ? text : undefined),
  writeFrom: (holder: UnitFolder, held: string): string =>
    holder === '' ? held : held.slice(holder.length + 1),
};

export { UnitFolder };
