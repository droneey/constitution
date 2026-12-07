import { describe, expect, it } from 'bun:test';

import { buildMap } from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlRead } from '../../../document/value-objects';
import { writeVariable, YamlReadStatus, YamlRefusal } from '../../../document/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { readMeanings } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { ChapterId } from '../../../shelf/value-objects';
import { excludeVariable } from '../../value-objects';
import {
  buildCopy,
  buildJson,
  buildMarker,
  buildParameter,
  buildRegex,
} from '../../value-objects/__tests__/preset-settings.fixtures';
import { readPresets } from '../preset-reading.service';

const CORE_FILE = 'core/presets/agents.yaml';

const SLICE_FILE = 'languages/@python/_code/presets/python.yaml';

const corePlace = {
  chapter: ChapterId.create('core'),
  slice: undefined,
};

const slicePlace = {
  chapter: ChapterId.create('python'),
  slice: '_code',
};

describe('readPresets', () => {
  it.each<{
    readonly condition: string;
    readonly decoded: YamlRead;
    readonly found: readonly (readonly string[])[];
  }>([
    {
      condition: 'is unreadable',
      decoded: {
        cause: YamlRefusal.Unparsable,
        status: YamlReadStatus.Refused,
      },
      found: [
        [
          FindingCode.Unreadable,
          CORE_FILE,
          YamlRefusal.Unparsable,
        ],
      ],
    },
    {
      condition: 'is no map',
      decoded: {
        status: YamlReadStatus.Read,
        value: 'x',
      },
      found: [
        [
          FindingCode.WrongType,
          CORE_FILE,
          FindingReason.PresetMapExpected,
        ],
      ],
    },
    {
      condition: 'gives a rule no list',
      decoded: {
        status: YamlReadStatus.Read,
        value: buildMap({
          'r-a': 'x',
        }),
      },
      found: [
        [
          FindingCode.WrongType,
          'r-a',
          FindingReason.EntriesExpected,
          CORE_FILE,
        ],
      ],
    },
    {
      condition: 'writes an entry that is no map',
      decoded: {
        status: YamlReadStatus.Read,
        value: buildMap({
          'r-a': [
            'x',
          ],
        }),
      },
      found: [
        [
          FindingCode.WrongType,
          'r-a',
          FindingReason.EntryExpected,
          CORE_FILE,
        ],
      ],
    },
    {
      condition: 'tags an entry',
      decoded: {
        status: YamlReadStatus.Read,
        value: buildMap({
          'r-a': [
            buildJson(
              buildMap({
                with: [],
              }),
            ),
          ],
        }),
      },
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.TagOnEntry,
          'json',
        ],
      ],
    },
    {
      condition: 'writes a chapter as a key of an entry',
      decoded: {
        status: YamlReadStatus.Read,
        value: buildMap({
          'r-a': [
            buildMap({
              python: [
                'x',
              ],
            }),
          ],
        }),
      },
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.ChapterAsKey,
          'python',
        ],
      ],
    },
    {
      condition: 'gives with no list',
      decoded: {
        status: YamlReadStatus.Read,
        value: buildMap({
          'r-a': [
            buildMap({
              with: 'python',
            }),
          ],
        }),
      },
      found: [
        [
          FindingCode.WrongType,
          'r-a',
          FindingReason.ChaptersExpected,
          'with',
        ],
      ],
    },
    {
      condition: 'lists a chapter that is no text',
      decoded: {
        status: YamlReadStatus.Read,
        value: buildMap({
          'r-a': [
            buildMap({
              with: [
                'python',
                3,
              ],
            }),
          ],
        }),
      },
      found: [
        [
          FindingCode.WrongType,
          'r-a',
          FindingReason.ChapterIdExpected,
          'with[2]',
        ],
      ],
    },
    {
      condition: 'gives whole no boolean',
      decoded: {
        status: YamlReadStatus.Read,
        value: buildMap({
          'r-a': [
            buildMap({
              whole: 'yes',
            }),
          ],
        }),
      },
      found: [
        [
          FindingCode.WrongType,
          'r-a',
          FindingReason.BooleanExpected,
          'whole',
        ],
      ],
    },
    {
      condition: 'writes a regex that is no place',
      decoded: {
        status: YamlReadStatus.Read,
        value: buildMap({
          'r-a': [
            buildMap({
              'a.json': buildMap({
                k: buildRegex('bad'),
                l: [
                  buildRegex(buildMarker('a')),
                ],
                m: buildCopy(
                  buildMap({
                    n: buildRegex(3),
                  }),
                ),
              }),
            }),
          ],
        }),
      },
      found: [
        [
          FindingCode.WrongType,
          'r-a',
          FindingReason.RegexPlaceExpected,
          '!regex',
        ],
        [
          FindingCode.WrongType,
          'r-a',
          FindingReason.RegexPlaceExpected,
          '!regex',
        ],
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.CopyNotWhole,
        ],
      ],
    },
    {
      condition: "writes a regex of the unit's exclude",
      decoded: {
        status: YamlReadStatus.Read,
        value: buildMap({
          'r-a': [
            buildMap({
              'a.json': buildMap({
                l: [
                  buildRegex(excludeVariable),
                ],
              }),
            }),
          ],
        }),
      },
      found: [],
    },
    {
      condition: 'writes a regex text that reads a parameter, and one that also reads a place',
      decoded: {
        status: YamlReadStatus.Read,
        value: buildMap({
          'r-a': [
            buildMap({
              'a.json': buildMap({
                k: buildRegex(`^${buildParameter('words')}$`),
                l: [
                  buildRegex(`${buildMarker('a')}${buildParameter('words')}`),
                  buildRegex(`${writeVariable('unit.members')}${buildParameter('words')}`),
                ],
              }),
            }),
          ],
        }),
      },
      found: [
        [
          FindingCode.WrongType,
          'r-a',
          FindingReason.RegexPlaceExpected,
          '!regex',
        ],
        [
          FindingCode.WrongType,
          'r-a',
          FindingReason.RegexPlaceExpected,
          '!regex',
        ],
      ],
    },
    {
      condition: 'writes a regex that is no place in a list',
      decoded: {
        status: YamlReadStatus.Read,
        value: buildMap({
          'r-a': [
            buildMap({
              'a.json': buildMap({
                l: [
                  buildRegex('bad'),
                ],
              }),
            }),
          ],
        }),
      },
      found: [
        [
          FindingCode.WrongType,
          'r-a',
          FindingReason.RegexPlaceExpected,
          '!regex',
        ],
      ],
    },
    {
      condition: 'writes a regex over a part of a place',
      decoded: {
        status: YamlReadStatus.Read,
        value: buildMap({
          'r-a': [
            buildMap({
              'a.json': buildMap({
                k: buildRegex(buildMarker('a.exclude')),
                l: buildRegex([
                  buildMarker('a'),
                  buildMarker('b.include'),
                ]),
              }),
            }),
          ],
        }),
      },
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.SplitNotWhole,
          buildMarker('a.exclude'),
        ],
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.SplitNotWhole,
          buildMarker('b.include'),
        ],
      ],
    },
    {
      condition: 'writes a chapter as a key of a base',
      decoded: {
        status: YamlReadStatus.Read,
        value: buildMap({
          '*': [
            buildMap({
              python: [
                'x',
              ],
            }),
          ],
        }),
      },
      found: [],
    },
  ])('should find what the preset file breaks when it $condition', ({ decoded, found }) => {
    // Act
    const read = readPresets({
      chapters: new Set([
        'python',
      ]),
      decoded: new Map([
        [
          CORE_FILE,
          decoded,
        ],
      ]),
      files: [
        {
          path: CORE_FILE,
          place: corePlace,
        },
      ],
      texts: new Map(),
    });

    // Assert
    expect(readMeanings(read.findings)).toStrictEqual(found);
  });

  it('should find a preset file unreadable when it is not decoded', () => {
    // Act
    const read = readPresets({
      chapters: new Set(),
      decoded: new Map(),
      files: [
        {
          path: CORE_FILE,
          place: corePlace,
        },
      ],
      texts: new Map(),
    });

    // Assert
    expect(readMeanings(read.findings)).toStrictEqual([
      [
        FindingCode.Unreadable,
        CORE_FILE,
      ],
    ]);
  });

  it('should read no base or entry of a preset file that is unreadable', () => {
    // Act
    const read = readPresets({
      chapters: new Set(),
      decoded: new Map([
        [
          CORE_FILE,
          {
            cause: YamlRefusal.Unparsable,
            status: YamlReadStatus.Refused,
          },
        ],
      ]),
      files: [
        {
          path: CORE_FILE,
          place: corePlace,
        },
      ],
      texts: new Map(),
    });

    // Assert
    expect(read).toStrictEqual({
      bases: [],
      entries: [],
      findings: [
        {
          code: FindingCode.Unreadable,
          detail: [
            YamlRefusal.Unparsable,
          ],
          family: LawFamily.Records,
          subject: CORE_FILE,
        },
      ],
      uncopied: [],
    });
  });

  it('should find no chapter as a key in the fields with and whole, when chapters are named so', () => {
    // Act
    const read = readPresets({
      chapters: new Set([
        'whole',
        'with',
      ]),
      decoded: new Map([
        [
          CORE_FILE,
          {
            status: YamlReadStatus.Read,
            value: buildMap({
              'r-a': [
                buildMap({
                  whole: true,
                  with: [],
                }),
              ],
            }),
          },
        ],
      ]),
      files: [
        {
          path: CORE_FILE,
          place: corePlace,
        },
      ],
      texts: new Map(),
    });

    // Assert
    expect(read.findings).toStrictEqual([]);
  });

  it("should read an entry of a chapter's preset file as of its chapter's tool, with the texts its with lists", () => {
    // Arrange
    const ruffFile = 'languages/@python/presets/ruff.yaml';
    const pythonPlace = {
      chapter: ChapterId.create('python'),
      slice: undefined,
    };

    // Act
    const read = readPresets({
      chapters: new Set(),
      decoded: new Map([
        [
          ruffFile,
          {
            status: YamlReadStatus.Read,
            value: buildMap({
              'r-a': [
                buildMap({
                  'a.json': buildMap({}),
                  with: [
                    'toml',
                    3,
                  ],
                }),
              ],
            }),
          },
        ],
      ]),
      files: [
        {
          path: ruffFile,
          place: pythonPlace,
        },
      ],
      texts: new Map(),
    });

    // Assert
    expect(read).toStrictEqual({
      bases: [],
      entries: [
        {
          file: ruffFile,
          files: buildMap({
            'a.json': buildMap({}),
          }),
          isWhole: false,
          place: pythonPlace,
          presetFile: ruffFile,
          rule: 'r-a',
          tool: 'python',
          with: [
            'toml',
          ],
        },
      ],
      findings: [
        {
          code: FindingCode.WrongType,
          detail: [
            FindingReason.ChapterIdExpected,
            'with[2]',
          ],
          family: LawFamily.Records,
          subject: 'r-a',
        },
      ],
      uncopied: [],
    });
  });

  it('should read the bases and entries of the preset files, and the files no entry copies', () => {
    // Arrange
    const agents = buildMap({
      '*': [
        buildMap({
          'AGENTS.md': [
            'x',
          ],
          whole: true,
        }),
      ],
      'r-a': [
        buildMap({
          'a.json': buildMap({
            k: 1,
          }),
          whole: true,
          with: [
            'python',
          ],
        }),
        buildMap({
          'x.toml': buildCopy('copied/x.toml'),
        }),
      ],
    });
    const python = buildMap({
      '*': [
        buildMap({
          'b.json': buildMap({}),
        }),
      ],
    });

    // Act
    const read = readPresets({
      chapters: new Set([
        'python',
      ]),
      decoded: new Map([
        [
          CORE_FILE,
          {
            status: YamlReadStatus.Read,
            value: agents,
          },
        ],
        [
          SLICE_FILE,
          {
            status: YamlReadStatus.Read,
            value: python,
          },
        ],
      ]),
      files: [
        {
          path: CORE_FILE,
          place: corePlace,
        },
        {
          path: 'core/presets/copied/x.toml',
          place: corePlace,
        },
        {
          path: 'core/presets/stray.txt',
          place: corePlace,
        },
        {
          path: SLICE_FILE,
          place: slicePlace,
        },
      ],
      texts: new Map([
        [
          'core/presets/copied/x.toml',
          'plain',
        ],
      ]),
    });

    // Assert
    expect(read).toStrictEqual({
      bases: [
        {
          file: CORE_FILE,
          files: buildMap({
            'AGENTS.md': [
              'x',
            ],
          }),
          hasWhole: true,
          place: corePlace,
          presetFile: CORE_FILE,
          tool: 'agents',
          with: [],
        },
        {
          file: SLICE_FILE,
          files: new Map(),
          hasWhole: false,
          place: slicePlace,
          presetFile: SLICE_FILE,
          tool: 'python',
          with: [],
        },
      ],
      entries: [
        {
          file: `${CORE_FILE}#1`,
          files: buildMap({
            'a.json': buildMap({
              k: 1,
            }),
          }),
          isWhole: true,
          place: corePlace,
          presetFile: CORE_FILE,
          rule: 'r-a',
          tool: 'agents',
          with: [
            'python',
          ],
        },
        {
          file: `${CORE_FILE}#2`,
          files: buildMap({
            'x.toml': buildCopy('copied/x.toml'),
          }),
          isWhole: false,
          place: corePlace,
          presetFile: CORE_FILE,
          rule: 'r-a',
          tool: 'agents',
          with: [],
        },
      ],
      findings: [
        {
          code: FindingCode.UnknownFile,
          detail: [
            FindingReason.FileNotCopied,
          ],
          family: LawFamily.Books,
          subject: 'core/presets/stray.txt',
        },
      ],
      uncopied: [
        'core/presets/stray.txt',
      ],
    });
  });
});
