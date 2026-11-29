import { describe, expect, it } from 'bun:test';

import { mapOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlMap } from '../../../document/value-objects';
import { writeVariable, YamlKind } from '../../../document/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { readMeanings } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { membersVariable, presetsVariable } from '../../value-objects';
import {
  copyOf,
  jsonOf,
  markerOf,
  parameterOf,
  regexOf,
  taggedOf,
} from '../../value-objects/__tests__/preset-settings.fixtures';
import { checkFiles } from '../preset-vocabulary-check.service';

const PRESET_FILE = 'core/_code/presets/tool.yaml';

const entryAt = {
  holdsWhole: false,
  isBase: false,
  presetFile: PRESET_FILE,
  reader: 'core',
  shown: `${PRESET_FILE}#1`,
  subject: 'r-a',
};

describe('checkFiles', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly (readonly string[])[];
    readonly raw: YamlMap;
  }>([
    {
      condition: 'it writes a map under a known extension',
      found: [],
      raw: mapOf({
        'a.json': mapOf({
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
      raw: mapOf({
        makefile: mapOf({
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
      raw: mapOf({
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
      raw: mapOf({
        list: regexOf([
          markerOf('a'),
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
      raw: mapOf({
        lines: [
          'a',
          `${writeVariable('unit.top')}/x`,
        ],
      }),
    },
    {
      condition: 'it writes a format tag on a whole file',
      found: [],
      raw: mapOf({
        conf: jsonOf(
          mapOf({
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
      raw: mapOf({
        'a.json': mapOf({
          k: jsonOf(mapOf({})),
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
      raw: mapOf({
        'a.json': mapOf({
          k: taggedOf('text', 'x'),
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
      raw: mapOf({
        'a.json': mapOf({
          k: taggedOf('zzz', 'x'),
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
      raw: mapOf({
        conf: copyOf(3),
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
      raw: mapOf({
        conf: copyOf('  '),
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
      raw: mapOf({
        conf: copyOf(`${presetsVariable}/x`),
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
      raw: mapOf({
        conf: copyOf(` ${presetsVariable}/x `),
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
      raw: mapOf({
        conf: copyOf(' copied/missing.txt '),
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
      raw: mapOf({
        conf: copyOf('../../../../x'),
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
      raw: mapOf({
        conf: copyOf('copied/missing.txt'),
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
      raw: mapOf({
        'a.json': mapOf({
          k: copyOf('x'),
        }),
      }),
    },
    {
      condition: 'it writes a default in a root file',
      found: [],
      raw: mapOf({
        notes: taggedOf('default', 'x'),
      }),
    },
    {
      condition: 'it writes a default under the presets folder',
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.DefaultUnderPresets,
        ],
      ],
      raw: mapOf({
        [`${presetsVariable}/tool/notes`]: taggedOf('default', 'x'),
      }),
    },
    {
      condition: 'it writes a format tag on a whole file under the presets folder',
      found: [],
      raw: mapOf({
        [`${presetsVariable}/tool/conf`]: jsonOf(
          mapOf({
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
          FindingReason.MembersInScalar,
          membersVariable,
        ],
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.MembersInScalar,
          membersVariable,
        ],
      ],
      raw: mapOf({
        'a.json': mapOf({
          k: membersVariable,
        }),
        notes: taggedOf('default', membersVariable),
      }),
    },
    {
      condition: 'it writes a regex that reads the members',
      found: [],
      raw: mapOf({
        'a.json': mapOf({
          k: regexOf(membersVariable),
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
      raw: mapOf({
        'a.json !zzz': mapOf({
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
      raw: mapOf({
        'a.json': mapOf({
          'k ? c': [
            membersVariable,
            regexOf(markerOf('a')),
          ],
        }),
      }),
    },
  ])('should find what a file breaks when $condition', ({ found, raw }) => {
    // Act
    const { findings } = checkFiles(entryAt, {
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
          markerOf('x'),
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
        markerOf('x'),
      ],
      [
        'x.txt',
        'plain',
      ],
    ]);

    // Act
    const checked = checkFiles(entryAt, {
      raw: mapOf({
        'x.txt': copyOf(path),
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
        `${parameterOf('y')} ${markerOf('x')} ${writeVariable('env.z')} ${markerOf('x')}`,
      ],
    ]);

    // Act
    const checked = checkFiles(entryAt, {
      raw: mapOf({
        'reads.toml': copyOf(path),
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
            markerOf('x'),
          ],
          family: LawFamily.Records,
          subject: 'r-a',
        },
        {
          code: FindingCode.CopyReadsRecord,
          detail: [
            path,
            parameterOf('y'),
          ],
          family: LawFamily.Records,
          subject: 'r-a',
        },
      ],
    });
  });

  it('should find a default in an entry that holds its rule wholly', () => {
    // Act
    const { findings } = checkFiles(
      {
        ...entryAt,
        holdsWhole: true,
      },
      {
        raw: mapOf({
          notes: taggedOf('default', 'x'),
        }),
        texts: new Map(),
      },
    );

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.BadValue,
        'r-a',
        FindingReason.DefaultWithWhole,
      ],
    ]);
  });

  it("should find an unknown format of a base on the base's shown name", () => {
    // Act
    const { findings } = checkFiles(
      {
        ...entryAt,
        isBase: true,
        subject: '*',
      },
      {
        raw: mapOf({
          makefile: mapOf({}),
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
