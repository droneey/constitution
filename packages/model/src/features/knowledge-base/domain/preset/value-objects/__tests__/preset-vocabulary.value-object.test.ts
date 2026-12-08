import { describe, expect, it } from 'bun:test';

import { writeVariable } from '../../../document/value-objects';
import { FindingReason } from '../../../finding/value-objects';
import {
  checkIsFormatTag,
  checkIsPresetTag,
  GuardReplacement,
  generatorValues,
  getFilePath,
  goneValues,
  KEY_TAG,
  retiredTags,
  SLOT_KEY,
  splitUnitStart,
  UnitStart,
} from '../preset-vocabulary.value-object';

const unitTop = writeVariable('unit.top');

const unitLeaf = writeVariable('unit.leaf');

describe('checkIsPresetTag', () => {
  it.each<{
    readonly condition: string;
    readonly isTag: boolean;
    readonly tag: string;
  }>([
    {
      condition: 'it tags a value',
      isTag: true,
      tag: 'regex',
    },
    {
      condition: 'it tags a format',
      isTag: true,
      tag: 'ini',
    },
    {
      condition: 'it is retired',
      isTag: false,
      tag: 'text',
    },
  ])('should answer $isTag for $tag when $condition', ({ isTag, tag }) => {
    // Act
    const answer = checkIsPresetTag(tag);

    // Assert
    expect(answer).toBe(isTag);
  });
});

describe('checkIsFormatTag', () => {
  it.each<{
    readonly condition: string;
    readonly isFormat: boolean;
    readonly tag: string;
  }>([
    {
      condition: 'it writes a format',
      isFormat: true,
      tag: 'ini',
    },
    {
      condition: 'it tags a value',
      isFormat: false,
      tag: 'copy',
    },
    {
      condition: 'it is retired',
      isFormat: false,
      tag: 'text',
    },
  ])('should answer $isFormat for $tag when $condition', ({ isFormat, tag }) => {
    // Act
    const answer = checkIsFormatTag(tag);

    // Assert
    expect(answer).toBe(isFormat);
  });
});

describe('GuardReplacement.read', () => {
  it.each<{
    readonly condition: string;
    readonly key: string;
    readonly replacement: ReturnType<typeof GuardReplacement.read>;
  }>([
    {
      condition: "the guard reads a unit's parent",
      key: `a.json ? ${writeVariable('unit.parent')}`,
      replacement: {
        kind: GuardReplacement.kinds.Folders,
        path: 'a.json',
      },
    },
    {
      condition: "the guard reads a unit's depth",
      key: `a.json ? ${writeVariable('unit.depth')}`,
      replacement: {
        kind: GuardReplacement.kinds.Folders,
        path: 'a.json',
      },
    },
    {
      condition: 'the guard asks for the top file',
      key: `a.json ? ${writeVariable('file.isTop')}`,
      replacement: {
        kind: GuardReplacement.kinds.Top,
        path: 'a.json',
      },
    },
    {
      condition: 'the guard asks for the repository root',
      key: `a.json ? ${writeVariable('unit.isRepositoryRoot')}`,
      replacement: {
        kind: GuardReplacement.kinds.Top,
        path: 'a.json',
      },
    },
    {
      condition: 'the guard asks for no workspace root',
      key: `a.json ? !${writeVariable('workspace.isRoot')}`,
      replacement: {
        kind: GuardReplacement.kinds.Leaf,
        path: 'a.json',
      },
    },
    {
      condition: 'the guard asks for the workspace root',
      key: `a.json ? ${writeVariable('workspace.isRoot')}`,
      replacement: {
        kind: GuardReplacement.kinds.Members,
        path: 'a.json',
      },
    },
    {
      condition: 'the guard reads nothing known',
      key: 'a.json ? other',
      replacement: {
        kind: GuardReplacement.kinds.With,
        path: 'a.json',
      },
    },
    {
      condition: 'the key has no guard',
      key: 'a.json',
      replacement: {
        kind: GuardReplacement.kinds.With,
        path: 'a.json',
      },
    },
    {
      condition: 'two spaces stand before the guard',
      key: 'a.json  ? other',
      replacement: {
        kind: GuardReplacement.kinds.With,
        path: 'a.json',
      },
    },
    {
      condition: "the path, which holds no guard, reads a unit's parent",
      key: `${writeVariable('unit.parent')}/a.json`,
      replacement: {
        kind: GuardReplacement.kinds.With,
        path: `${writeVariable('unit.parent')}/a.json`,
      },
    },
  ])('should read the replacement of a guard when $condition', ({ key, replacement }) => {
    // Act
    const read = GuardReplacement.read(key);

    // Assert
    expect(read).toStrictEqual(replacement);
  });
});

describe('getFilePath', () => {
  it.each<{
    readonly condition: string;
    readonly key: string;
    readonly path: string;
  }>([
    {
      condition: 'the key starts at the top unit and holds a guard',
      key: `${unitTop}/a.json ? x`,
      path: 'a.json',
    },
    {
      condition: 'the key starts at the leaf unit',
      key: `${unitLeaf}/b/c.toml`,
      path: 'b/c.toml',
    },
    {
      condition: 'no slash follows the unit start',
      key: `${unitTop}a.json`,
      path: `${unitTop}a.json`,
    },
    {
      condition: 'the key has no unit start',
      key: 'd.yaml',
      path: 'd.yaml',
    },
  ])('should read $path as the path of the file key when $condition', ({ key, path }) => {
    // Act
    const read = getFilePath(key);

    // Assert
    expect(read).toBe(path);
  });
});

describe('splitUnitStart', () => {
  it.each<{
    readonly condition: string;
    readonly key: string;
    readonly path: string;
    readonly start: UnitStart | undefined;
  }>([
    {
      condition: 'the key starts at the top unit',
      key: `${unitTop}/a.json`,
      path: 'a.json',
      start: UnitStart.Top,
    },
    {
      condition: 'the key starts at the leaf unit',
      key: `${unitLeaf}/b.toml`,
      path: 'b.toml',
      start: UnitStart.Leaf,
    },
    {
      condition: 'the key has no unit start',
      key: 'c.yaml',
      path: 'c.yaml',
      start: undefined,
    },
  ])(
    'should split $key into its start $start and its path when $condition',
    ({ key, path, start }) => {
      // Act
      const split = splitUnitStart(key);

      // Assert
      expect(split).toStrictEqual({
        path,
        start,
      });
    },
  );
});

describe('retiredTags', () => {
  it.each<{
    readonly reason: FindingReason;
    readonly tag: string;
  }>([
    {
      reason: FindingReason.TagTextRetired,
      tag: 'text',
    },
    {
      reason: FindingReason.TagJsoncRetired,
      tag: 'jsonc',
    },
    {
      reason: FindingReason.TagWordsRetired,
      tag: 'words',
    },
    {
      reason: FindingReason.TagCommandsRetired,
      tag: 'commands',
    },
    {
      reason: FindingReason.TagReplaceRetired,
      tag: 'replace',
    },
    {
      reason: FindingReason.TagSortedRetired,
      tag: 'sorted',
    },
    {
      reason: FindingReason.TagInheritsRetired,
      tag: 'inherits',
    },
    {
      reason: FindingReason.TagPlaceRetired,
      tag: 'place',
    },
  ])('should give $reason as the reason $tag is retired', ({ reason, tag }) => {
    // Act
    const given = retiredTags.get(tag);

    // Assert
    expect(given).toBe(reason);
  });
});

describe('goneValues', () => {
  it.each<{
    readonly reason: FindingReason;
    readonly gone: string;
  }>([
    {
      reason: FindingReason.GoneMembers,
      gone: 'workspace.members',
    },
    {
      reason: FindingReason.GoneIsRoot,
      gone: 'workspace.isRoot',
    },
    {
      reason: FindingReason.GoneTop,
      gone: 'file.isTop',
    },
    {
      reason: FindingReason.GoneRun,
      gone: 'constitution.run',
    },
    {
      reason: FindingReason.GoneTop,
      gone: 'unit.isRepositoryRoot',
    },
    {
      reason: FindingReason.GoneFolders,
      gone: 'unit.parent',
    },
    {
      reason: FindingReason.GoneFolders,
      gone: 'unit.depth',
    },
    {
      reason: FindingReason.GoneNamespace,
      gone: 'workspace',
    },
    {
      reason: FindingReason.GoneNamespace,
      gone: 'file',
    },
    {
      reason: FindingReason.GoneValue,
      gone: 'package',
    },
    {
      reason: FindingReason.GoneValue,
      gone: 'term',
    },
    {
      reason: FindingReason.GoneValue,
      gone: 'role',
    },
    {
      reason: FindingReason.UnitValuesClosed,
      gone: 'unit',
    },
  ])('should give $reason as the reason $gone is gone', ({ gone, reason }) => {
    // Act
    const given = goneValues.get(gone);

    // Assert
    expect(given).toBe(reason);
  });
});

describe('generatorValues', () => {
  it.each<{
    readonly names: ReadonlySet<string>;
    readonly namespace: string;
  }>([
    {
      names: new Set([
        'presets',
        'path',
      ]),
      namespace: 'constitution',
    },
    {
      names: new Set([
        'top',
        'leaf',
        'members',
        'members.name',
        'exclude',
      ]),
      namespace: 'unit',
    },
  ])(
    'should give the values the program writes in the namespace $namespace',
    ({ names, namespace }) => {
      // Act
      const given = generatorValues.get(namespace);

      // Assert
      expect(given).toStrictEqual(names);
    },
  );
});

describe('KEY_TAG', () => {
  it.each<{
    readonly condition: string;
    readonly isTagged: boolean;
    readonly key: string;
  }>([
    {
      condition: 'the tag ends the key',
      isTagged: true,
      key: 'a.json !json',
    },
    {
      condition: 'more of the key follows the tag',
      isTagged: false,
      key: 'a !json/b.json',
    },
  ])(
    'should answer $isTagged to whether $key ends in a tag when $condition',
    ({ isTagged, key }) => {
      // Act
      const answer = KEY_TAG.test(key);

      // Assert
      expect(answer).toBe(isTagged);
    },
  );
});

describe('SLOT_KEY', () => {
  it.each<{
    readonly condition: string;
    readonly isSlot: boolean;
    readonly key: string;
  }>([
    {
      condition: 'the whole key names a slot',
      isSlot: true,
      key: 'rules@strict',
    },
    {
      condition: 'the key selects an item by its slot',
      isSlot: true,
      key: 'rules[slot=strict]',
    },
    {
      condition: 'a folder comes before the slot',
      isSlot: false,
      key: 'a/rules@strict',
    },
    {
      condition: 'more of the key follows the slot',
      isSlot: false,
      key: 'rules@strict.json',
    },
  ])('should answer $isSlot to whether $key names a slot when $condition', ({ isSlot, key }) => {
    // Act
    const answer = SLOT_KEY.test(key);

    // Assert
    expect(answer).toBe(isSlot);
  });
});
