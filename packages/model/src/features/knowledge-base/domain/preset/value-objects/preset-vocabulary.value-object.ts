import { MarkNamespace, writeMark, writeMarkPattern } from '../../document/value-objects';
import { FindingReason } from '../../finding/value-objects';
import { checkIsMember, requireGroup } from '../../shared/utils';

const membersVariable = writeMark(MarkNamespace.Unit, 'members');

const memberNameVariable = writeMark(MarkNamespace.Unit, 'members.name');

const excludeVariable = writeMark(MarkNamespace.Unit, 'exclude');

const UNIT_LISTS = [
  membersVariable,
  memberNameVariable,
  excludeVariable,
] as const;

enum PresetTag {
  Copy = 'copy',
  Ini = 'ini',
  Json = 'json',
  Regex = 'regex',
}

const checkIsPresetTag = (tag: string): tag is PresetTag =>
  Object.values(PresetTag).some((known) => known === tag);

const FORMAT_TAGS = [
  PresetTag.Json,
  PresetTag.Ini,
] as const;

const VALUE_TAGS = [
  PresetTag.Regex,
  PresetTag.Copy,
] as const;

type FormatTag = (typeof FORMAT_TAGS)[number];

const checkIsFormatTag = (tag: string): tag is FormatTag => checkIsMember(FORMAT_TAGS, tag);

const retiredTags: ReadonlyMap<string, FindingReason> = new Map([
  [
    'text',
    FindingReason.TagTextRetired,
  ],
  [
    'jsonc',
    FindingReason.TagJsoncRetired,
  ],
  [
    'words',
    FindingReason.TagWordsRetired,
  ],
  [
    'commands',
    FindingReason.TagCommandsRetired,
  ],
  [
    'replace',
    FindingReason.TagReplaceRetired,
  ],
  [
    'sorted',
    FindingReason.TagSortedRetired,
  ],
  [
    'inherits',
    FindingReason.TagInheritsRetired,
  ],
  [
    'place',
    FindingReason.TagPlaceRetired,
  ],
]);

const GUARD = /\s\?\s.*/s;

const KEY_TAG = /\s!(?<tag>[a-z]+)$/;

const SLOT_KEY = /^[^@\s/!]+@[a-z][a-z0-9-]*$|\[slot=/;

const unitStart = new RegExp(writeMarkPattern(MarkNamespace.Unit, 'top|leaf'), 'g');

const modelNamespaces: ReadonlySet<string> = new Set(Object.values(MarkNamespace));

const generatorValues: ReadonlyMap<string, ReadonlySet<string>> = new Map([
  [
    'constitution',
    new Set([
      'presets',
      'path',
    ]),
  ],
  [
    'unit',
    new Set([
      'top',
      'leaf',
      'members',
      'members.name',
      'exclude',
    ]),
  ],
]);

const goneValues: ReadonlyMap<string, FindingReason> = new Map([
  [
    'workspace.members',
    FindingReason.GoneMembers,
  ],
  [
    'workspace.isRoot',
    FindingReason.GoneIsRoot,
  ],
  [
    'file.isTop',
    FindingReason.GoneTop,
  ],
  [
    'constitution.run',
    FindingReason.GoneRun,
  ],
  [
    'unit.isRepositoryRoot',
    FindingReason.GoneTop,
  ],
  [
    'unit.parent',
    FindingReason.GoneFolders,
  ],
  [
    'unit.depth',
    FindingReason.GoneFolders,
  ],
  [
    'workspace',
    FindingReason.GoneNamespace,
  ],
  [
    'file',
    FindingReason.GoneNamespace,
  ],
  [
    'package',
    FindingReason.GoneValue,
  ],
  [
    'term',
    FindingReason.GoneValue,
  ],
  [
    'role',
    FindingReason.GoneValue,
  ],
  [
    'unit',
    FindingReason.UnitValuesClosed,
  ],
]);

const BACKREFERENCE = /\$1(?![0-9])/;

const WILDCARD = /[*?]/;

enum GuardReplacementKind {
  Folders = 'folders',
  Leaf = 'leaf',
  Members = 'members',
  Top = 'top',
  With = 'with',
}

interface GuardReplacement {
  readonly kind: GuardReplacementKind;
  readonly path: string;
}

const readGuardReplacementKind = (condition: string): GuardReplacementKind => {
  if (
    condition.includes(writeMark(MarkNamespace.Unit, 'parent')) ||
    condition.includes(writeMark(MarkNamespace.Unit, 'depth'))
  ) {
    return GuardReplacementKind.Folders;
  }

  if (
    condition.includes(writeMark(MarkNamespace.File, 'isTop')) ||
    condition.includes(writeMark(MarkNamespace.Unit, 'isRepositoryRoot'))
  ) {
    return GuardReplacementKind.Top;
  }

  if (condition.includes(`!${writeMark(MarkNamespace.Workspace, 'isRoot')}`)) {
    return GuardReplacementKind.Leaf;
  }

  return condition.includes(writeMark(MarkNamespace.Workspace, 'isRoot'))
    ? GuardReplacementKind.Members
    : GuardReplacementKind.With;
};

const readGuardReplacement = (key: string): GuardReplacement => {
  const guard = GUARD.exec(key);
  const path = key.slice(0, guard?.index).trim();

  return {
    kind: readGuardReplacementKind(key.slice(guard?.index ?? key.length)),
    path,
  };
};

const GuardReplacement = {
  kinds: GuardReplacementKind,
  read: readGuardReplacement,
};

enum UnitStart {
  Leaf = 'leaf',
  Top = 'top',
}

const splitUnitStart = (
  key: string,
): {
  readonly path: string;
  readonly start: UnitStart | undefined;
} => {
  const path = key.replace(GUARD, '');
  const start = new RegExp(`^${unitStart.source}`).exec(path);

  return start !== null && path.slice(start[0].length).startsWith('/')
    ? {
        path: path.slice(start[0].length + 1),
        start: requireGroup(start, 'id') === UnitStart.Top ? UnitStart.Top : UnitStart.Leaf,
      }
    : {
        path,
        start: undefined,
      };
};

const getFilePath = (key: string): string => splitUnitStart(key).path;

export {
  BACKREFERENCE,
  checkIsFormatTag,
  checkIsPresetTag,
  excludeVariable,
  FORMAT_TAGS,
  GUARD,
  GuardReplacement,
  generatorValues,
  getFilePath,
  goneValues,
  KEY_TAG,
  memberNameVariable,
  membersVariable,
  modelNamespaces,
  PresetTag,
  retiredTags,
  SLOT_KEY,
  splitUnitStart,
  UNIT_LISTS,
  UnitStart,
  unitStart,
  VALUE_TAGS,
  WILDCARD,
};
