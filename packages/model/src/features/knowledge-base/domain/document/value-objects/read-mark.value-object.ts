import { ID_PART } from '../../shelf/value-objects';

const recordId = String.raw`(?:${ID_PART}\/)?${ID_PART}`;

enum MarkNamespace {
  Constitution = 'constitution',
  File = 'file',
  Marker = 'marker',
  Parameter = 'parameter',
  Unit = 'unit',
  Workspace = 'workspace',
}

// Why: Biome's noTemplateCurlyInString refuses a `${` in a plain string, so the dollar is written apart.
const markOpening = [
  '$',
  '{',
].join('');

const writeVariable = (name: string): string => `${markOpening}${name}}`;

const writeMarkOpening = (namespace: MarkNamespace): string => `${markOpening}${namespace}.`;

const writeMark = (namespace: MarkNamespace, name: string): string =>
  writeVariable(`${namespace}.${name}`);

const checkHoldsMark = (text: string): boolean => text.includes(markOpening);

const writeMarkPattern = (namespacePattern: string, name = recordId, group = 'id'): string =>
  String.raw`\$\{${namespacePattern}\.(?<${group}>${name})\}`;

const parameterMark = new RegExp(writeMarkPattern(MarkNamespace.Parameter), 'g');

const markerMark = new RegExp(writeMarkPattern(MarkNamespace.Marker), 'g');

const readMark = new RegExp(
  writeMarkPattern(`(?<namespace>${MarkNamespace.Parameter}|${MarkNamespace.Marker})`),
  'g',
);

const referenceItem = new RegExp(`^(?<negated>!?)${writeMarkPattern(MarkNamespace.Marker)}$`);

const placeItemMark = new RegExp(
  String.raw`^${writeMarkPattern(MarkNamespace.Marker, recordId, 'whole')}(?:\/${writeMarkPattern(MarkNamespace.Marker, recordId, 'part')})?$`,
);

const variableMark = new RegExp(
  writeMarkPattern('(?<namespace>[A-Za-z]+)', '[A-Za-z0-9_./-]+', 'name'),
  'g',
);

export {
  checkHoldsMark,
  MarkNamespace,
  markerMark,
  parameterMark,
  placeItemMark,
  readMark,
  referenceItem,
  variableMark,
  writeMark,
  writeMarkOpening,
  writeMarkPattern,
  writeVariable,
};
