import { describe, expect, it } from 'bun:test';

import { writeVariable } from '../../../document/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { readMeanings } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { excludeVariable, membersVariable, presetsVariable } from '../../value-objects';
import { checkPresetText, createBadValueFinding, TextPlace } from '../preset-text-check.service';

const unitTop = writeVariable('unit.top');

const unitLeaf = writeVariable('unit.leaf');

describe('createBadValueFinding', () => {
  it('should give a bad-value finding of the records on its subject', () => {
    // Act
    const finding = createBadValueFinding('r-a', [
      FindingReason.SlotGone,
    ]);

    // Assert
    expect(finding).toStrictEqual({
      code: FindingCode.BadValue,
      detail: [
        FindingReason.SlotGone,
      ],
      family: LawFamily.Records,
      subject: 'r-a',
    });
  });
});

describe('checkPresetText', () => {
  it.each<{
    readonly condition: string;
    readonly detail: readonly string[];
    readonly text: string;
    readonly where: TextPlace;
  }>([
    {
      condition: 'a file key keeps a guard on the workspace root',
      detail: [
        FindingReason.GuardMembers,
        `a.json ? ${writeVariable('workspace.isRoot')}`,
        'a.json',
      ],
      text: `a.json ? ${writeVariable('workspace.isRoot')}`,
      where: TextPlace.File,
    },
    {
      condition: 'a file key holds a question mark',
      detail: [
        FindingReason.QuestionMarkInFileKey,
        'a?b.json',
      ],
      text: 'a?b.json',
      where: TextPlace.File,
    },
    {
      condition: 'a file key writes two unit starts',
      detail: [
        FindingReason.UnitStartTwice,
        `${unitTop}/${unitLeaf}/a`,
      ],
      text: `${unitTop}/${unitLeaf}/a`,
      where: TextPlace.File,
    },
    {
      condition: 'a file key writes a unit start after its first folder',
      detail: [
        FindingReason.UnitStartNotFirst,
        `x/${unitLeaf}/a`,
        unitLeaf,
      ],
      text: `x/${unitLeaf}/a`,
      where: TextPlace.File,
    },
    {
      condition: 'a file key names no path after its unit start',
      detail: [
        FindingReason.UnitStartNotFirst,
        `${unitTop}/`,
        unitTop,
      ],
      text: `${unitTop}/`,
      where: TextPlace.File,
    },
    {
      condition: 'a file key names only a space after its unit start',
      detail: [
        FindingReason.UnitStartNotFirst,
        `${unitTop}/ `,
        unitTop,
      ],
      text: `${unitTop}/ `,
      where: TextPlace.File,
    },
    {
      condition: 'a file key writes no slash after its unit start',
      detail: [
        FindingReason.UnitStartNotFirst,
        `${unitTop}.json`,
        unitTop,
      ],
      text: `${unitTop}.json`,
      where: TextPlace.File,
    },
    {
      condition: 'a file key reads the gone run plan',
      detail: [
        FindingReason.GoneRun,
        writeVariable('constitution.run'),
      ],
      text: writeVariable('constitution.run'),
      where: TextPlace.File,
    },
    {
      condition: 'a file key starts the gone run plan at a unit',
      detail: [
        FindingReason.GoneRun,
        writeVariable('constitution.run'),
      ],
      text: `${unitTop}/${writeVariable('constitution.run')}`,
      where: TextPlace.File,
    },
    {
      condition: 'a value reads the members twice',
      detail: [
        FindingReason.UnitListInScalar,
        `${membersVariable} ${membersVariable}`,
        membersVariable,
      ],
      text: `${membersVariable} ${membersVariable}`,
      where: TextPlace.Value,
    },
    {
      condition: "a value reads the unit's exclude",
      detail: [
        FindingReason.UnitListInScalar,
        `x/${excludeVariable}`,
        excludeVariable,
      ],
      text: `x/${excludeVariable}`,
      where: TextPlace.Value,
    },
    {
      condition: "a file key reads the unit's exclude",
      detail: [
        FindingReason.UnitListInFileKey,
        `${excludeVariable}.json`,
        excludeVariable,
      ],
      text: `${excludeVariable}.json`,
      where: TextPlace.File,
    },
    {
      condition: 'a key keeps a guard',
      detail: [
        FindingReason.GuardInKey,
        'a ? b',
      ],
      text: 'a ? b',
      where: TextPlace.Key,
    },
    {
      condition: 'a key keeps a guard and a trailing space',
      detail: [
        FindingReason.GuardInKey,
        'a ? b',
      ],
      text: 'a ? b ',
      where: TextPlace.Key,
    },
    {
      condition: 'a file key keeps a guard and a trailing space',
      detail: [
        FindingReason.GuardMembers,
        `a.json ? ${writeVariable('workspace.isRoot')}`,
        'a.json',
      ],
      text: `a.json ? ${writeVariable('workspace.isRoot')} `,
      where: TextPlace.File,
    },
    {
      condition: 'a value writes a unit start',
      detail: [
        FindingReason.UnitStartOutsideFileKey,
        `${unitTop}/x`,
      ],
      text: `${unitTop}/x`,
      where: TextPlace.Value,
    },
    {
      condition: 'a long value writes a unit start',
      detail: [
        FindingReason.UnitStartOutsideFileKey,
        `${unitTop}/xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxy`,
      ],
      text: `${unitTop}/xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxyyy`,
      where: TextPlace.Value,
    },
    {
      condition: "a key reads the unit's members",
      detail: [
        FindingReason.UnitListInSettingKey,
        membersVariable,
        membersVariable,
      ],
      text: membersVariable,
      where: TextPlace.Key,
    },
    {
      condition: "a key reads the unit's exclude",
      detail: [
        FindingReason.UnitListInSettingKey,
        excludeVariable,
        excludeVariable,
      ],
      text: excludeVariable,
      where: TextPlace.Key,
    },
    {
      condition: 'an item reads the members twice',
      detail: [
        FindingReason.UnitListTwice,
        `${membersVariable} ${membersVariable}`,
        membersVariable,
      ],
      text: `${membersVariable} ${membersVariable}`,
      where: TextPlace.Item,
    },
    {
      condition: 'an item reads the exclude twice',
      detail: [
        FindingReason.UnitListTwice,
        `${excludeVariable}/${excludeVariable}`,
        excludeVariable,
      ],
      text: `${excludeVariable}/${excludeVariable}`,
      where: TextPlace.Item,
    },
    {
      condition: 'a key writes a retired tag',
      detail: [
        FindingReason.TagTextRetired,
        'text',
      ],
      text: 'a !text',
      where: TextPlace.Key,
    },
    {
      condition: 'a file key writes an unknown tag',
      detail: [
        FindingReason.TagUnknownOnKey,
        'zzz',
      ],
      text: 'a.json !zzz',
      where: TextPlace.File,
    },
    {
      condition: 'a key names a slot',
      detail: [
        FindingReason.SlotGone,
      ],
      text: 'tool@slot-a',
      where: TextPlace.Key,
    },
    {
      condition: "a value reads the workspace's members",
      detail: [
        FindingReason.GoneMembers,
        writeVariable('workspace.members'),
      ],
      text: writeVariable('workspace.members'),
      where: TextPlace.Value,
    },
    {
      condition: 'a value reads a gone workspace value',
      detail: [
        FindingReason.GoneNamespace,
        writeVariable('workspace.other'),
      ],
      text: writeVariable('workspace.other'),
      where: TextPlace.Value,
    },
    {
      condition: 'an item reads an unknown constitution value',
      detail: [
        FindingReason.NotGeneratorValue,
        writeVariable('constitution.nope'),
      ],
      text: writeVariable('constitution.nope'),
      where: TextPlace.Item,
    },
    {
      condition: 'a marker names a part no place has',
      detail: [
        FindingReason.SplitPartUnknown,
        writeVariable('marker.src-file.other'),
      ],
      text: writeVariable('marker.src-file.other'),
      where: TextPlace.Item,
    },
    {
      condition: 'an item writes text around a part of a place',
      detail: [
        FindingReason.SplitNotWhole,
        `!${writeVariable('marker.src-file.include')}`,
      ],
      text: `!${writeVariable('marker.src-file.include')}`,
      where: TextPlace.Item,
    },
    {
      condition: 'a key reads a part of a place',
      detail: [
        FindingReason.SplitNotWhole,
        writeVariable('marker.src-file.exclude'),
      ],
      text: writeVariable('marker.src-file.exclude'),
      where: TextPlace.Key,
    },
    {
      condition: 'a scalar value reads a part of a place',
      detail: [
        FindingReason.SplitNotWhole,
        writeVariable('marker.src-file.include'),
      ],
      text: writeVariable('marker.src-file.include'),
      where: TextPlace.Value,
    },
  ])('should find one bad value when $condition', ({ detail, text, where }) => {
    // Act
    const findings = checkPresetText({
      subject: 'r-a',
      text,
      where,
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.BadValue,
        'r-a',
        ...detail,
      ],
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly found: readonly (readonly string[])[];
    readonly text: string;
    readonly where: TextPlace;
  }>([
    {
      condition: 'a guarded file key writes two unit starts',
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.GuardMembers,
          `${unitTop}/${unitLeaf}/a ? ${writeVariable('workspace.isRoot')}`,
          `${unitTop}/${unitLeaf}/a`,
        ],
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.UnitStartTwice,
          `${unitTop}/${unitLeaf}/a`,
        ],
      ],
      text: `${unitTop}/${unitLeaf}/a ? ${writeVariable('workspace.isRoot')}`,
      where: TextPlace.File,
    },
    {
      condition: 'a guarded file key writes a retired tag',
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.GuardMembers,
          `a.json !text ? ${writeVariable('workspace.isRoot')}`,
          'a.json !text',
        ],
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.TagTextRetired,
          'text',
        ],
      ],
      text: `a.json !text ? ${writeVariable('workspace.isRoot')}`,
      where: TextPlace.File,
    },
    {
      condition: 'a guarded key writes a retired tag',
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.GuardInKey,
          'a !text ? b',
        ],
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.TagTextRetired,
          'text',
        ],
      ],
      text: 'a !text ? b',
      where: TextPlace.Key,
    },
    {
      condition: 'a key that names a slot writes a retired tag',
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.TagTextRetired,
          'text',
        ],
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.SlotGone,
        ],
      ],
      text: 'tool@slot-a !text',
      where: TextPlace.Key,
    },
  ])('should find each bad value when $condition', ({ found, text, where }) => {
    // Act
    const findings = checkPresetText({
      subject: 'r-a',
      text,
      where,
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual(found);
  });

  it.each<{
    readonly condition: string;
    readonly text: string;
    readonly where: TextPlace;
  }>([
    {
      condition: 'a file key writes a path after its unit start',
      text: `${unitTop}/a.json`,
      where: TextPlace.File,
    },
    {
      condition: 'a value keeps a guard',
      text: 'a ? b',
      where: TextPlace.Value,
    },
    {
      condition: 'an item reads the members once',
      text: membersVariable,
      where: TextPlace.Item,
    },
    {
      condition: 'a value reads a marker',
      text: writeVariable('marker.src-file'),
      where: TextPlace.Value,
    },
    {
      condition: 'a value ends in what a key would read as a retired tag',
      text: 'a !text',
      where: TextPlace.Value,
    },
    {
      condition: 'an item is a whole part of a qualified place',
      text: writeVariable('marker.book/src-file.exclude'),
      where: TextPlace.Item,
    },
  ])('should find nothing when $condition', ({ text, where }) => {
    // Act
    const findings = checkPresetText({
      subject: 'r-a',
      text,
      where,
    });

    // Assert
    expect(findings).toStrictEqual([]);
  });

  it('should find nothing in a value that reads parameters, other namespaces and generator values', () => {
    // Arrange
    const text = `${writeVariable('parameter.x')} ${writeVariable('env.HOME')} ${presetsVariable}`;

    // Act
    const findings = checkPresetText({
      subject: 'r-a',
      text,
      where: TextPlace.Value,
    });

    // Assert
    expect(findings).toStrictEqual([]);
  });
});
