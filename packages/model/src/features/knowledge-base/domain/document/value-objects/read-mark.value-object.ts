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

// Why: Biome's noTemplateCurlyInString refuses a `${` in a plain string,
// so the dollar is written apart.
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

enum SplitPart {
  Exclude = 'exclude',
  Include = 'include',
  Module = 'module',
}

const splitName = String.raw`(?<id>${recordId})\.(?<part>${SplitPart.Include}|${SplitPart.Exclude}|${SplitPart.Module})`;

const splitMark = new RegExp(String.raw`\$\{${MarkNamespace.Marker}\.${splitName}\}`, 'g');

const splitItem = new RegExp(`^${splitMark.source}$`);

const splitVariable = new RegExp(`^${splitName}$`);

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
  SplitPart,
  splitItem,
  splitMark,
  splitVariable,
  variableMark,
  writeMark,
  writeMarkOpening,
  writeMarkPattern,
  writeVariable,
};
