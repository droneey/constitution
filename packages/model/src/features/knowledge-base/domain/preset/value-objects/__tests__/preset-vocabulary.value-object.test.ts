import { describe, expect, it } from 'bun:test';

import { FindingReason } from '../../../finding/value-objects';
import type { UnitStart } from '../preset-vocabulary.value-object';
import {
  GuardReplacement,
  generatorValues,
  goneValues,
  KEY_TAG,
  retiredTags,
  SLOT_KEY,
  splitUnitStart,
  UnitValue,
} from '../preset-vocabulary.value-object';

describe('GuardReplacement.read', () => {
  it.each<{
    readonly condition: string;
    readonly key: string;
    readonly kind: ReturnType<typeof GuardReplacement.read>['kind'];
  }>([
    {
      condition: "the guard reads a unit's parent",
      key: `a.json ? \${unit.parent}`,
      kind: GuardReplacement.kinds.Folders,
    },
    {
      condition: "the guard reads a unit's depth",
      key: `a.json ? \${unit.depth}`,
      kind: GuardReplacement.kinds.Folders,
    },
    {
      condition: 'the guard asks for the top file',
      key: `a.json ? \${file.isTop}`,
      kind: GuardReplacement.kinds.Top,
    },
    {
      condition: 'the guard asks for the repository root',
      key: `a.json ? \${unit.isRepositoryRoot}`,
      kind: GuardReplacement.kinds.Top,
    },
    {
      condition: 'the guard asks for no workspace root',
      key: `a.json ? !\${workspace.isRoot}`,
      kind: GuardReplacement.kinds.Leaf,
    },
    {
      condition: 'the guard asks for the workspace root',
      key: `a.json ? \${workspace.isRoot}`,
      kind: GuardReplacement.kinds.Members,
    },
    {
      condition: 'the guard reads nothing known',
      key: 'a.json ? other',
      kind: GuardReplacement.kinds.With,
    },
    {
      condition: 'the key has no guard',
      key: 'a.json',
      kind: GuardReplacement.kinds.With,
    },
    {
      condition: 'two spaces stand before the guard',
      key: 'a.json  ? other',
      kind: GuardReplacement.kinds.With,
    },
  ])('should read the replacement of a guard when $condition', ({ key, kind }) => {
    // Act
    const read = GuardReplacement.read(key);

    // Assert
    expect(read).toStrictEqual({
      kind,
      path: 'a.json',
    });
  });

  it("should read no guard in a path that reads a unit's parent", () => {
    // Act
    const read = GuardReplacement.read(`\${unit.parent}/a.json`);

    // Assert
    expect(read).toStrictEqual({
      kind: GuardReplacement.kinds.With,
      path: `\${unit.parent}/a.json`,
    });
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
      condition: 'the key starts at the top unit and holds a guard',
      key: `\${unit.top}/a.json ? x`,
      path: 'a.json',
      start: UnitValue.Top,
    },
    {
      condition: 'the key starts at the leaf unit',
      key: `\${unit.leaf}/b.toml`,
      path: 'b.toml',
      start: UnitValue.Leaf,
    },
    {
      condition: 'no slash follows the unit start',
      key: `\${unit.top}a.json`,
      path: `\${unit.top}a.json`,
      start: undefined,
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
  it('should give each retired tag the reason it is retired', () => {
    // Act
    const given = Object.fromEntries(retiredTags);

    // Assert
    expect(given).toStrictEqual({
      commands: FindingReason.TagCommandsRetired,
      inherits: FindingReason.TagInheritsRetired,
      jsonc: FindingReason.TagJsoncRetired,
      place: FindingReason.TagPlaceRetired,
      replace: FindingReason.TagReplaceRetired,
      sorted: FindingReason.TagSortedRetired,
      text: FindingReason.TagTextRetired,
      words: FindingReason.TagWordsRetired,
    });
  });
});

describe('goneValues', () => {
  it('should give each gone value the reason it is gone', () => {
    // Act
    const given = Object.fromEntries(goneValues);

    // Assert
    expect(given).toStrictEqual({
      'constitution.run': FindingReason.GoneRun,
      file: FindingReason.GoneNamespace,
      'file.isTop': FindingReason.GoneTop,
      package: FindingReason.GoneValue,
      role: FindingReason.GoneValue,
      term: FindingReason.GoneValue,
      unit: FindingReason.UnitValuesClosed,
      'unit.depth': FindingReason.GoneFolders,
      'unit.isRepositoryRoot': FindingReason.GoneTop,
      'unit.parent': FindingReason.GoneFolders,
      workspace: FindingReason.GoneNamespace,
      'workspace.isRoot': FindingReason.GoneIsRoot,
      'workspace.members': FindingReason.GoneMembers,
    });
  });
});

describe('generatorValues', () => {
  it('should give the values the program writes in each namespace', () => {
    // Act
    const given = Object.fromEntries(generatorValues);

    // Assert
    expect(given).toStrictEqual({
      constitution: new Set([
        'presets',
      ]),
      unit: new Set([
        'top',
        'leaf',
        'members',
        'exclude',
      ]),
    });
  });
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
