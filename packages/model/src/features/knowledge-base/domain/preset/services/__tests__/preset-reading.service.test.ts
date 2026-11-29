import { describe, expect, it } from 'bun:test';

import { mapOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlRead } from '../../../document/value-objects';
import { YamlRefusal } from '../../../document/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { readMeanings } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { ChapterId } from '../../../shelf/value-objects';
import {
  copyOf,
  jsonOf,
  markerOf,
  regexOf,
  taggedOf,
} from '../../value-objects/__tests__/preset-settings.fixtures';
import { readPresets } from '../preset-reading.service';

const CORE_FILE = 'core/presets/agents.yaml';

const SLICE_FILE = 'languages/@python/_code/presets/python.yaml';

const corePlace = {
  chapter: ChapterId.of('core'),
  slice: undefined,
};

const slicePlace = {
  chapter: ChapterId.of('python'),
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
        isRead: false,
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
        isRead: true,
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
        isRead: true,
        value: mapOf({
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
        isRead: true,
        value: mapOf({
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
        isRead: true,
        value: mapOf({
          'r-a': [
            jsonOf(
              mapOf({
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
        isRead: true,
        value: mapOf({
          'r-a': [
            mapOf({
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
        isRead: true,
        value: mapOf({
          'r-a': [
            mapOf({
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
        isRead: true,
        value: mapOf({
          'r-a': [
            mapOf({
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
        isRead: true,
        value: mapOf({
          'r-a': [
            mapOf({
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
        isRead: true,
        value: mapOf({
          'r-a': [
            mapOf({
              'a.json': mapOf({
                k: regexOf('bad'),
                l: [
                  regexOf(markerOf('a')),
                ],
                m: copyOf(
                  mapOf({
                    n: regexOf(3),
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
      condition: 'writes a regex that is no place in a list',
      decoded: {
        isRead: true,
        value: mapOf({
          'r-a': [
            mapOf({
              'a.json': mapOf({
                l: [
                  regexOf('bad'),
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
      condition: 'writes a chapter as a key of a base',
      decoded: {
        isRead: true,
        value: mapOf({
          '*': [
            mapOf({
              python: [
                'x',
              ],
            }),
          ],
        }),
      },
      found: [],
    },
    {
      condition: 'writes a default in an entry that holds its rule wholly',
      decoded: {
        isRead: true,
        value: mapOf({
          'r-a': [
            mapOf({
              notes: taggedOf('default', 'x'),
              whole: true,
            }),
          ],
        }),
      },
      found: [
        [
          FindingCode.BadValue,
          'r-a',
          FindingReason.DefaultWithWhole,
        ],
      ],
    },
    {
      condition: 'writes a default in a base that holds its whole',
      decoded: {
        isRead: true,
        value: mapOf({
          '*': [
            mapOf({
              notes: taggedOf('default', 'x'),
              whole: true,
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
            isRead: false,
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
            isRead: true,
            value: mapOf({
              'r-a': [
                mapOf({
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
      chapter: ChapterId.of('python'),
      slice: undefined,
    };

    // Act
    const read = readPresets({
      chapters: new Set(),
      decoded: new Map([
        [
          ruffFile,
          {
            isRead: true,
            value: mapOf({
              'r-a': [
                mapOf({
                  'a.json': mapOf({}),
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
          files: mapOf({
            'a.json': mapOf({}),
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
    const agents = mapOf({
      '*': [
        mapOf({
          'AGENTS.md': [
            'x',
          ],
          whole: true,
        }),
      ],
      'r-a': [
        mapOf({
          'a.json': mapOf({
            k: 1,
          }),
          whole: true,
          with: [
            'python',
          ],
        }),
        mapOf({
          'x.toml': copyOf('copied/x.toml'),
        }),
      ],
    });
    const python = mapOf({
      '*': [
        mapOf({
          'b.json': mapOf({}),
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
            isRead: true,
            value: agents,
          },
        ],
        [
          SLICE_FILE,
          {
            isRead: true,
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
          files: mapOf({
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
          files: mapOf({
            'a.json': mapOf({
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
          files: mapOf({
            'x.toml': copyOf('copied/x.toml'),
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
