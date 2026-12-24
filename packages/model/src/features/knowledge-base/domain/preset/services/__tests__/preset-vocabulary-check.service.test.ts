import { describe, expect, it } from 'bun:test';

import { YamlKind } from '../../../document/value-objects';
import { readYamlMap } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, FindingReason } from '../../../finding/value-objects';
import { checkEntryFiles } from '../preset-vocabulary-check.service';
import { buildRecordFinding } from './preset-laws.fixtures';

const PRESET_FILE = 'core/_code/presets/tool.yaml';

const entryAt = {
  isBase: false,
  presetFile: PRESET_FILE,
  reader: 'core',
  shown: `${PRESET_FILE}#1`,
  subject: 'r-a',
};

const buildBadValue = (...detail: readonly string[]): Finding =>
  buildRecordFinding(FindingCode.BadValue, 'r-a', ...detail);

describe('checkEntryFiles', () => {
  it.each<{
    readonly condition: string;
    readonly files: string;
    readonly found: readonly Finding[];
  }>([
    {
      condition:
        'it writes a map under a known extension, or a format tag on a whole file, one under the presets folder among them',
      files: `
        a.json: { k: v }
        conf: !json { k: 1 }
        \${constitution.presets}/tool/conf: !json { k: 1 }
      `,
      found: [],
    },
    {
      condition: 'it writes a map under no extension',
      files: 'makefile: { k: v }',
      found: [
        buildRecordFinding(FindingCode.FormatUnknown, 'r-a', 'makefile', YamlKind.Map),
      ],
    },
    {
      condition: 'it writes a text under no extension',
      files: 'readme: text',
      found: [
        buildRecordFinding(FindingCode.FormatUnknown, 'r-a', 'readme', YamlKind.Text),
      ],
    },
    {
      condition: 'it writes a regex list under no extension',
      files: `list: !regex ["\${marker.a}"]`,
      found: [
        buildRecordFinding(FindingCode.FormatUnknown, 'r-a', 'list', YamlKind.List),
      ],
    },
    {
      condition: 'it writes lines under no extension, one an item that starts a unit',
      files: `lines: [a, "\${unit.top}/x"]`,
      found: [
        buildBadValue(FindingReason.UnitStartOutsideFileKey, `\${unit.top}/x`),
      ],
    },
    {
      condition: 'it writes a format tag inside a file',
      files: 'a.json: { k: !json {} }',
      found: [
        buildBadValue(FindingReason.FormatTagNotWhole, 'json'),
      ],
    },
    {
      condition: 'it writes a retired tag',
      files: 'a.json: { k: !text x }',
      found: [
        buildBadValue(FindingReason.TagTextRetired, 'text'),
      ],
    },
    {
      condition: 'it writes a tag of no set',
      files: 'a.json: { k: !zzz x }',
      found: [
        buildBadValue(FindingReason.TagUnknown, 'zzz'),
      ],
    },
    {
      condition: 'it writes a copy of no path',
      files: 'conf: !copy {}',
      found: [
        buildRecordFinding(FindingCode.WrongType, 'r-a', FindingReason.CopyPathExpected),
      ],
    },
    {
      condition: 'it writes a copy of an empty path',
      files: 'conf: !copy "  "',
      found: [
        buildRecordFinding(FindingCode.WrongType, 'r-a', FindingReason.CopyPathExpected),
      ],
    },
    {
      condition: 'it writes a copy whose padded path reads a variable',
      files: `conf: !copy " \${constitution.presets}/x "`,
      found: [
        buildBadValue(FindingReason.CopyPathReadsVariable, `\${constitution.presets}/x`),
      ],
    },
    {
      condition: 'it writes a copy of a padded path to a file the book lacks',
      files: 'conf: !copy " copied/missing.txt "',
      found: [
        buildBadValue(FindingReason.CopyTargetMissing, 'copied/missing.txt'),
      ],
    },
    {
      condition: 'it writes a copy inside a file',
      files: 'a.json: { k: !copy x }',
      found: [
        buildBadValue(FindingReason.CopyNotWhole),
      ],
    },
    {
      condition: 'it writes a file and a setting whose scalars read the members',
      files: `
        a.json: { k: "\${unit.members}" }
        b.json: \${unit.members}
      `,
      found: [
        buildBadValue(FindingReason.UnitListInScalar, `\${unit.members}`, `\${unit.members}`),
        buildBadValue(FindingReason.UnitListInScalar, `\${unit.members}`, `\${unit.members}`),
      ],
    },
    {
      condition: 'it writes a regex that reads the members',
      files: `a.json: { k: !regex "\${unit.members}" }`,
      found: [],
    },
    {
      condition: "it writes a regex of the unit's exclude as a list item and as a scalar",
      files: `a.json: { k: !regex "\${unit.exclude}", l: [!regex "\${unit.exclude}"] }`,
      found: [
        buildBadValue(FindingReason.UnitListInScalar, `\${unit.exclude}`, `\${unit.exclude}`),
      ],
    },
    {
      condition: 'it writes a regex text that reads a parameter and an unknown constitution value',
      files: `a.json: { k: !regex "^\${parameter.words}/\${constitution.nope}$" }`,
      found: [
        buildBadValue(FindingReason.NotGeneratorValue, `\${constitution.nope}`),
      ],
    },
    {
      condition: 'it writes a file key of a known extension and an unknown tag',
      files: 'a.json !zzz: { k: v }',
      found: [
        buildBadValue(FindingReason.TagUnknownOnKey, 'zzz'),
      ],
    },
    {
      condition: 'it writes a guarded setting key',
      files: `a.json: { k ? c: ["\${unit.members}", !regex "\${marker.a}"] }`,
      found: [
        buildBadValue(FindingReason.GuardInKey, 'k ? c'),
      ],
    },
  ])('should find what a file breaks when $condition', ({ files, found }) => {
    // Act
    const { findings } = checkEntryFiles(entryAt, {
      raw: readYamlMap(files),
      texts: new Map(),
    });

    // Assert
    expect(findings).toStrictEqual(found);
  });

  it.each<{
    readonly condition: string;
    readonly copied: readonly string[];
    readonly findings: readonly Finding[];
    readonly path: string;
  }>([
    {
      condition: 'its padded path climbs to a folder above its own',
      copied: [
        'core/_code/shared/x.txt',
      ],
      findings: [
        buildRecordFinding(FindingCode.CopyReadsRecord, 'r-a', '../shared/x.txt', `\${marker.x}`),
      ],
      path: ' ../shared/x.txt ',
    },
    {
      condition: 'its path climbs above the book',
      copied: [],
      findings: [
        buildRecordFinding(
          FindingCode.BadValue,
          'r-a',
          FindingReason.CopyTargetMissing,
          '../../../../x.txt',
        ),
      ],
      path: '../../../../x.txt',
    },
  ])('should copy the file a copy names when $condition', ({ copied, findings, path }) => {
    // Arrange
    const texts = new Map([
      [
        'core/other.txt',
        'plain',
      ],
      [
        'core/_code/shared/x.txt',
        `\${marker.x}`,
      ],
      [
        'x.txt',
        'plain',
      ],
    ]);

    // Act
    const checked = checkEntryFiles(entryAt, {
      raw: readYamlMap(`x.txt: !copy "${path}"`),
      texts,
    });

    // Assert
    expect(checked).toStrictEqual({
      copied,
      findings,
    });
  });

  it('should find each record a copied file reads, once, and hold the file copied', () => {
    // Arrange
    const path = './copied//reads.toml';
    const texts = new Map([
      [
        'core/_code/presets/copied/reads.toml',
        `\${parameter.y} \${marker.x} \${env.z} \${marker.x}`,
      ],
    ]);

    // Act
    const checked = checkEntryFiles(entryAt, {
      raw: readYamlMap(`reads.toml: !copy ${path}`),
      texts,
    });

    // Assert
    expect(checked).toStrictEqual({
      copied: [
        'core/_code/presets/copied/reads.toml',
      ],
      findings: [
        buildRecordFinding(FindingCode.CopyReadsRecord, 'r-a', path, `\${marker.x}`),
        buildRecordFinding(FindingCode.CopyReadsRecord, 'r-a', path, `\${parameter.y}`),
      ],
    });
  });

  it("should find an unknown format of a base on the base's shown name", () => {
    // Act
    const { findings } = checkEntryFiles(
      {
        ...entryAt,
        isBase: true,
        subject: '*',
      },
      {
        raw: readYamlMap('makefile: {}'),
        texts: new Map(),
      },
    );

    // Assert
    expect(findings).toStrictEqual([
      buildRecordFinding(
        FindingCode.FormatUnknown,
        'core/_code/presets/tool.yaml#1',
        'makefile',
        YamlKind.Map,
      ),
    ]);
  });
});
