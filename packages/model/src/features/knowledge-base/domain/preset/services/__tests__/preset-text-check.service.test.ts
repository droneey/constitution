import { describe, expect, it } from 'bun:test';

import type { Finding } from '../../../finding/value-objects';
import { FindingCode, FindingReason } from '../../../finding/value-objects';
import { checkPresetText, TextPlace } from '../preset-text-check.service';
import { buildRecordFinding } from './preset-laws.fixtures';

const buildBadValue = (...detail: readonly string[]): Finding =>
  buildRecordFinding(FindingCode.BadValue, 'r-a', ...detail);

describe('checkPresetText', () => {
  it.each<{
    readonly condition: string;
    readonly finding: Finding;
    readonly text: string;
    readonly where: TextPlace;
  }>([
    {
      condition: 'a file key keeps a guard on the workspace root',
      finding: buildBadValue(FindingReason.GuardMembers, `a.json ? \${workspace.isRoot}`, 'a.json'),
      text: `a.json ? \${workspace.isRoot}`,
      where: TextPlace.File,
    },
    {
      condition: 'a file key holds a question mark',
      finding: buildBadValue(FindingReason.QuestionMarkInFileKey, 'a?b.json'),
      text: 'a?b.json',
      where: TextPlace.File,
    },
    {
      condition: 'a file key writes two unit starts',
      finding: buildBadValue(FindingReason.UnitStartTwice, `\${unit.top}/\${unit.leaf}/a`),
      text: `\${unit.top}/\${unit.leaf}/a`,
      where: TextPlace.File,
    },
    {
      condition: 'a file key writes a unit start after its first folder',
      finding: buildBadValue(FindingReason.UnitStartNotFirst, `x/\${unit.leaf}/a`, `\${unit.leaf}`),
      text: `x/\${unit.leaf}/a`,
      where: TextPlace.File,
    },
    {
      condition: 'a file key names no path after its unit start',
      finding: buildBadValue(FindingReason.UnitStartNotFirst, `\${unit.top}/`, `\${unit.top}`),
      text: `\${unit.top}/`,
      where: TextPlace.File,
    },
    {
      condition: 'a file key names only a space after its unit start',
      finding: buildBadValue(FindingReason.UnitStartNotFirst, `\${unit.top}/ `, `\${unit.top}`),
      text: `\${unit.top}/ `,
      where: TextPlace.File,
    },
    {
      condition: 'a file key writes no slash after its unit start',
      finding: buildBadValue(FindingReason.UnitStartNotFirst, `\${unit.top}.json`, `\${unit.top}`),
      text: `\${unit.top}.json`,
      where: TextPlace.File,
    },
    {
      condition: 'a file key reads the gone run plan',
      finding: buildBadValue(FindingReason.GoneRun, `\${constitution.run}`),
      text: `\${constitution.run}`,
      where: TextPlace.File,
    },
    {
      condition: 'a file key starts the gone run plan at a unit',
      finding: buildBadValue(FindingReason.GoneRun, `\${constitution.run}`),
      text: `\${unit.top}/\${constitution.run}`,
      where: TextPlace.File,
    },
    {
      condition: 'a value reads the members twice',
      finding: buildBadValue(
        FindingReason.UnitListInScalar,
        `\${unit.members} \${unit.members}`,
        `\${unit.members}`,
      ),
      text: `\${unit.members} \${unit.members}`,
      where: TextPlace.Value,
    },
    {
      condition: "a value reads the unit's exclude",
      finding: buildBadValue(
        FindingReason.UnitListInScalar,
        `x/\${unit.exclude}`,
        `\${unit.exclude}`,
      ),
      text: `x/\${unit.exclude}`,
      where: TextPlace.Value,
    },
    {
      condition: "a file key reads the unit's exclude",
      finding: buildBadValue(
        FindingReason.UnitListInFileKey,
        `\${unit.exclude}.json`,
        `\${unit.exclude}`,
      ),
      text: `\${unit.exclude}.json`,
      where: TextPlace.File,
    },
    {
      condition: 'a key keeps a guard',
      finding: buildBadValue(FindingReason.GuardInKey, 'a ? b'),
      text: 'a ? b',
      where: TextPlace.Key,
    },
    {
      condition: 'a key keeps a guard and a trailing space',
      finding: buildBadValue(FindingReason.GuardInKey, 'a ? b'),
      text: 'a ? b ',
      where: TextPlace.Key,
    },
    {
      condition: 'a file key keeps a guard and a trailing space',
      finding: buildBadValue(FindingReason.GuardMembers, `a.json ? \${workspace.isRoot}`, 'a.json'),
      text: `a.json ? \${workspace.isRoot} `,
      where: TextPlace.File,
    },
    {
      condition: 'a value writes a unit start',
      finding: buildBadValue(FindingReason.UnitStartOutsideFileKey, `\${unit.top}/x`),
      text: `\${unit.top}/x`,
      where: TextPlace.Value,
    },
    {
      condition: 'a long value writes a unit start',
      finding: buildBadValue(
        FindingReason.UnitStartOutsideFileKey,
        `\${unit.top}/xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxy`,
      ),
      text: `\${unit.top}/xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxyyy`,
      where: TextPlace.Value,
    },
    {
      condition: "a key reads the unit's members",
      finding: buildBadValue(
        FindingReason.UnitListInSettingKey,
        `\${unit.members}`,
        `\${unit.members}`,
      ),
      text: `\${unit.members}`,
      where: TextPlace.Key,
    },
    {
      condition: "a key reads the unit's exclude",
      finding: buildBadValue(
        FindingReason.UnitListInSettingKey,
        `\${unit.exclude}`,
        `\${unit.exclude}`,
      ),
      text: `\${unit.exclude}`,
      where: TextPlace.Key,
    },
    {
      condition: 'an item reads the members twice',
      finding: buildBadValue(
        FindingReason.UnitListTwice,
        `\${unit.members} \${unit.members}`,
        `\${unit.members}`,
      ),
      text: `\${unit.members} \${unit.members}`,
      where: TextPlace.Item,
    },
    {
      condition: 'an item reads the exclude twice',
      finding: buildBadValue(
        FindingReason.UnitListTwice,
        `\${unit.exclude}/\${unit.exclude}`,
        `\${unit.exclude}`,
      ),
      text: `\${unit.exclude}/\${unit.exclude}`,
      where: TextPlace.Item,
    },
    {
      condition: 'a key writes a retired tag',
      finding: buildBadValue(FindingReason.TagTextRetired, 'text'),
      text: 'a !text',
      where: TextPlace.Key,
    },
    {
      condition: 'a file key writes an unknown tag',
      finding: buildBadValue(FindingReason.TagUnknownOnKey, 'zzz'),
      text: 'a.json !zzz',
      where: TextPlace.File,
    },
    {
      condition: 'a key names a slot',
      finding: buildBadValue(FindingReason.SlotGone),
      text: 'tool@slot-a',
      where: TextPlace.Key,
    },
    {
      condition: "a value reads the workspace's members",
      finding: buildBadValue(FindingReason.GoneMembers, `\${workspace.members}`),
      text: `\${workspace.members}`,
      where: TextPlace.Value,
    },
    {
      condition: 'a value reads a gone workspace value',
      finding: buildBadValue(FindingReason.GoneNamespace, `\${workspace.other}`),
      text: `\${workspace.other}`,
      where: TextPlace.Value,
    },
    {
      condition: 'an item reads an unknown constitution value',
      finding: buildBadValue(FindingReason.NotGeneratorValue, `\${constitution.nope}`),
      text: `\${constitution.nope}`,
      where: TextPlace.Item,
    },
    {
      condition: 'a marker names a part no place has',
      finding: buildBadValue(FindingReason.SplitPartUnknown, `\${marker.src-file.other}`),
      text: `\${marker.src-file.other}`,
      where: TextPlace.Item,
    },
    {
      condition: 'an item writes text around a part of a place',
      finding: buildBadValue(FindingReason.SplitNotWhole, `!\${marker.src-file.include}`),
      text: `!\${marker.src-file.include}`,
      where: TextPlace.Item,
    },
    {
      condition: 'a key reads a part of a place',
      finding: buildBadValue(FindingReason.SplitNotWhole, `\${marker.src-file.exclude}`),
      text: `\${marker.src-file.exclude}`,
      where: TextPlace.Key,
    },
    {
      condition: 'a scalar value reads a part of a place',
      finding: buildBadValue(FindingReason.SplitNotWhole, `\${marker.src-file.include}`),
      text: `\${marker.src-file.include}`,
      where: TextPlace.Value,
    },
  ])('should find one bad value when $condition', ({ finding, text, where }) => {
    // Act
    const findings = checkPresetText({
      subject: 'r-a',
      text,
      where,
    });

    // Assert
    expect(findings).toStrictEqual([
      finding,
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly text: string;
    readonly where: TextPlace;
  }>([
    {
      condition: 'a guarded file key writes two unit starts',
      found: [
        buildBadValue(
          FindingReason.GuardMembers,
          `\${unit.top}/\${unit.leaf}/a ? \${workspace.isRoot}`,
          `\${unit.top}/\${unit.leaf}/a`,
        ),
        buildBadValue(FindingReason.UnitStartTwice, `\${unit.top}/\${unit.leaf}/a`),
      ],
      text: `\${unit.top}/\${unit.leaf}/a ? \${workspace.isRoot}`,
      where: TextPlace.File,
    },
    {
      condition: 'a guarded file key writes a retired tag',
      found: [
        buildBadValue(
          FindingReason.GuardMembers,
          `a.json !text ? \${workspace.isRoot}`,
          'a.json !text',
        ),
        buildBadValue(FindingReason.TagTextRetired, 'text'),
      ],
      text: `a.json !text ? \${workspace.isRoot}`,
      where: TextPlace.File,
    },
    {
      condition: 'a guarded key writes a retired tag',
      found: [
        buildBadValue(FindingReason.GuardInKey, 'a !text ? b'),
        buildBadValue(FindingReason.TagTextRetired, 'text'),
      ],
      text: 'a !text ? b',
      where: TextPlace.Key,
    },
    {
      condition: 'a key that names a slot writes a retired tag',
      found: [
        buildBadValue(FindingReason.TagTextRetired, 'text'),
        buildBadValue(FindingReason.SlotGone),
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
    expect(findings).toStrictEqual(found);
  });

  it.each<{
    readonly condition: string;
    readonly text: string;
    readonly where: TextPlace;
  }>([
    {
      condition: 'a file key writes a path after its unit start',
      text: `\${unit.top}/a.json`,
      where: TextPlace.File,
    },
    {
      condition: 'a value keeps a guard',
      text: 'a ? b',
      where: TextPlace.Value,
    },
    {
      condition: 'an item reads the members once',
      text: `\${unit.members}`,
      where: TextPlace.Item,
    },
    {
      condition: 'a value reads a marker',
      text: `\${marker.src-file}`,
      where: TextPlace.Value,
    },
    {
      condition: 'a value ends in what a key would read as a retired tag',
      text: 'a !text',
      where: TextPlace.Value,
    },
    {
      condition: 'an item is a whole part of a qualified place',
      text: `\${marker.book/src-file.exclude}`,
      where: TextPlace.Item,
    },
    {
      condition: 'a value reads parameters, other namespaces and generator values',
      text: `\${parameter.x} \${env.HOME} \${constitution.presets}`,
      where: TextPlace.Value,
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
});
