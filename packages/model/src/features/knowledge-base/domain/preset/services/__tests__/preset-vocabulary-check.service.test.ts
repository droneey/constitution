import { describe, expect, it } from 'bun:test';

import { buildMap } from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlMap } from '../../../document/value-objects';
import { writeVariable, YamlKind } from '../../../document/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { readMeanings } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { excludeVariable, membersVariable, presetsVariable } from '../../value-objects';
import {
  buildCopy,
  buildJson,
  buildMarker,
  buildParameter,
  buildRegex,
  buildTagged,
} from '../../value-objects/__tests__/preset-settings.fixtures';
import { checkEntryFiles } from '../preset-vocabulary-check.service';

const PRESET_FILE = 'core/_code/presets/tool.yaml';

const entryAt = {
  isBase: false,
  presetFile: PRESET_FILE,
  reader: 'core',
  shown: `${PRESET_FILE}#1`,
  subject: 'r-a',
};

describe('checkEntryFiles', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly (readonly string[])[];
    readonly raw: YamlMap;
  }>([
    {
      condition: 'it writes a map under a known extension',
      found: [],
      raw: buildMap({
        'a.json': buildMap({
          k: 'v',
        }),
      }),
    },
    {
      condition: 'it writes a map under no extension',
      found: [
        [
          FindingCode.FormatUnknown,
          'r-a',
          'makefile',
          YamlKind.Map,
        ],
      ],
      raw: buildMap({
        makefile: buildMap({
          k: 'v',
        }),
      }),
    },
    {
      condition: 'it writes a text under no extension',
      found: [
        [
          FindingCode.FormatUnknown,
          'r-a',
          'readme',
          YamlKind.Text,
        ],
      ],
      raw: buildMap({
        readme: 'text',
      }),
    },
    {
      condition: 'it writes a regex list under no extension',
      found: [
        [
          FindingCode.FormatUnknown,
          'r-a',
          'list',
          YamlKind.List,
        ],
      ],
      raw: buildMap({
        list: buildRegex([
          buildMarker('a'),
        ]),
      }),
    },
    {
      condition: 'it writes lines under no extension, one an item that starts a unit',
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.UnitStartOutsideFileKey,
          `${writeVariable('unit.top')}/x`,
        ],
      ],
      raw: buildMap({
        lines: [
          'a',
          `${writeVariable('unit.top')}/x`,
        ],
      }),
    },
    {
      condition: 'it writes a format tag on a whole file',
      found: [],
      raw: buildMap({
        conf: buildJson(
          buildMap({
            k: 1,
          }),
        ),
      }),
    },
    {
      condition: 'it writes a format tag inside a file',
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.FormatTagNotWhole,
          'json',
        ],
      ],
      raw: buildMap({
        'a.json': buildMap({
          k: buildJson(buildMap({})),
        }),
      }),
    },
    {
      condition: 'it writes a retired tag',
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.TagTextRetired,
          'text',
        ],
      ],
      raw: buildMap({
        'a.json': buildMap({
          k: buildTagged('text', 'x'),
        }),
      }),
    },
    {
      condition: 'it writes a tag of no set',
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.TagUnknown,
          'zzz',
        ],
      ],
      raw: buildMap({
        'a.json': buildMap({
          k: buildTagged('zzz', 'x'),
        }),
      }),
    },
    {
      condition: 'it writes a copy of no path',
      found: [
        [
          FindingCode.WrongType,
          'r-a',
          FindingReason.CopyPathExpected,
        ],
      ],
      raw: buildMap({
        conf: buildCopy(3),
      }),
    },
    {
      condition: 'it writes a copy of an empty path',
      found: [
        [
          FindingCode.WrongType,
          'r-a',
          FindingReason.CopyPathExpected,
        ],
      ],
      raw: buildMap({
        conf: buildCopy('  '),
      }),
    },
    {
      condition: 'it writes a copy whose path reads a variable',
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.CopyPathReadsVariable,
          `${presetsVariable}/x`,
        ],
      ],
      raw: buildMap({
        conf: buildCopy(`${presetsVariable}/x`),
      }),
    },
    {
      condition: 'it writes a copy whose padded path reads a variable',
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.CopyPathReadsVariable,
          `${presetsVariable}/x`,
        ],
      ],
      raw: buildMap({
        conf: buildCopy(` ${presetsVariable}/x `),
      }),
    },
    {
      condition: 'it writes a copy of a padded path to a file the book lacks',
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.CopyTargetMissing,
          'copied/missing.txt',
        ],
      ],
      raw: buildMap({
        conf: buildCopy(' copied/missing.txt '),
      }),
    },
    {
      condition: 'it writes a copy from above the book',
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.CopyTargetMissing,
          '../../../../x',
        ],
      ],
      raw: buildMap({
        conf: buildCopy('../../../../x'),
      }),
    },
    {
      condition: 'it writes a copy of a file the book lacks',
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.CopyTargetMissing,
          'copied/missing.txt',
        ],
      ],
      raw: buildMap({
        conf: buildCopy('copied/missing.txt'),
      }),
    },
    {
      condition: 'it writes a copy inside a file',
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.CopyNotWhole,
        ],
      ],
      raw: buildMap({
        'a.json': buildMap({
          k: buildCopy('x'),
        }),
      }),
    },
    {
      condition: 'it writes a format tag on a whole file under the presets folder',
      found: [],
      raw: buildMap({
        [`${presetsVariable}/tool/conf`]: buildJson(
          buildMap({
            k: 1,
          }),
        ),
      }),
    },
    {
      condition: 'it writes a file and a setting whose scalars read the members',
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.UnitListInScalar,
          membersVariable,
          membersVariable,
        ],
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.UnitListInScalar,
          membersVariable,
          membersVariable,
        ],
      ],
      raw: buildMap({
        'a.json': buildMap({
          k: membersVariable,
        }),
        'b.json': membersVariable,
      }),
    },
    {
      condition: 'it writes a regex that reads the members',
      found: [],
      raw: buildMap({
        'a.json': buildMap({
          k: buildRegex(membersVariable),
        }),
      }),
    },
    {
      condition: "it writes a regex of the unit's exclude as a list item and as a scalar",
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.UnitListInScalar,
          excludeVariable,
          excludeVariable,
        ],
      ],
      raw: buildMap({
        'a.json': buildMap({
          k: buildRegex(excludeVariable),
          l: [
            buildRegex(excludeVariable),
          ],
        }),
      }),
    },
    {
      condition: 'it writes a regex text that reads a parameter and an unknown constitution value',
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.NotGeneratorValue,
          writeVariable('constitution.nope'),
        ],
      ],
      raw: buildMap({
        'a.json': buildMap({
          k: buildRegex(`^${buildParameter('words')}/${writeVariable('constitution.nope')}$`),
        }),
      }),
    },
    {
      condition: 'it writes a file key of a known extension and an unknown tag',
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.TagUnknownOnKey,
          'zzz',
        ],
      ],
      raw: buildMap({
        'a.json !zzz': buildMap({
          k: 'v',
        }),
      }),
    },
    {
      condition: 'it writes a guarded setting key',
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.GuardInKey,
          'k ? c',
        ],
      ],
      raw: buildMap({
        'a.json': buildMap({
          'k ? c': [
            membersVariable,
            buildRegex(buildMarker('a')),
          ],
        }),
      }),
    },
  ])('should find what a file breaks when $condition', ({ found, raw }) => {
    // Act
    const { findings } = checkEntryFiles(entryAt, {
      raw,
      texts: new Map(),
    });

    // Assert
    expect(readMeanings(findings)).toStrictEqual(found);
  });

  it.each<{
    readonly condition: string;
    readonly copied: readonly string[];
    readonly found: readonly (readonly string[])[];
    readonly path: string;
  }>([
    {
      condition: 'its padded path climbs to a folder above its own',
      copied: [
        'core/_code/shared/x.txt',
      ],
      found: [
        [
          FindingCode.CopyReadsRecord,
          'r-a',
          '../shared/x.txt',
          buildMarker('x'),
        ],
      ],
      path: ' ../shared/x.txt ',
    },
    {
      condition: 'its path climbs above the book',
      copied: [],
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.CopyTargetMissing,
          '../../../../x.txt',
        ],
      ],
      path: '../../../../x.txt',
    },
  ])('should copy the file a copy names when $condition', ({ copied, found, path }) => {
    // Arrange
    const texts = new Map([
      [
        'core/other.txt',
        'plain',
      ],
      [
        'core/_code/shared/x.txt',
        buildMarker('x'),
      ],
      [
        'x.txt',
        'plain',
      ],
    ]);

    // Act
    const checked = checkEntryFiles(entryAt, {
      raw: buildMap({
        'x.txt': buildCopy(path),
      }),
      texts,
    });

    // Assert
    expect({
      copied: checked.copied,
      found: readMeanings(checked.findings),
    }).toStrictEqual({
      copied,
      found,
    });
  });

  it('should find each record a copied file reads, once, and hold the file copied', () => {
    // Arrange
    const path = './copied//reads.toml';
    const texts = new Map([
      [
        'core/_code/presets/copied/reads.toml',
        `${buildParameter('y')} ${buildMarker('x')} ${writeVariable('env.z')} ${buildMarker('x')}`,
      ],
    ]);

    // Act
    const checked = checkEntryFiles(entryAt, {
      raw: buildMap({
        'reads.toml': buildCopy(path),
      }),
      texts,
    });

    // Assert
    expect(checked).toStrictEqual({
      copied: [
        'core/_code/presets/copied/reads.toml',
      ],
      findings: [
        {
          code: FindingCode.CopyReadsRecord,
          detail: [
            path,
            buildMarker('x'),
          ],
          family: LawFamily.Records,
          subject: 'r-a',
        },
        {
          code: FindingCode.CopyReadsRecord,
          detail: [
            path,
            buildParameter('y'),
          ],
          family: LawFamily.Records,
          subject: 'r-a',
        },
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
        raw: buildMap({
          makefile: buildMap({}),
        }),
        texts: new Map(),
      },
    );

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.FormatUnknown,
        'core/_code/presets/tool.yaml#1',
        'makefile',
        YamlKind.Map,
      ],
    ]);
  });
});
