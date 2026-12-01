import { describe, expect, it } from 'bun:test';

import { buildMap } from '../../../book/value-objects/__tests__/read-book.fixtures';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { readMeanings } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { presetsVariable } from '../../value-objects';
import {
  buildMarker,
  buildParameter,
  buildRegex,
} from '../../value-objects/__tests__/preset-settings.fixtures';
import {
  listEntryNameFindings,
  listFileFindings,
  listMisplacedFindings,
  listSliceFindings,
  listWithImpliedFindings,
} from '../entry-place-laws.service';
import {
  buildBase,
  buildChapter,
  buildEntry,
  buildJoinedPresetBook,
  buildPresetBook,
  buildRule,
  emptyVocabularyFile,
  noMarkers,
} from './preset-laws.fixtures';

const book = buildPresetBook({});

describe('listSliceFindings', () => {
  it('should find an entry at a chapter level or in another slice than its rule, and a base in a slice', () => {
    // Arrange
    const presets = {
      bases: [
        buildBase({
          chapter: 'core',
          files: buildMap({}),
          hasWhole: false,
          slice: '_code',
          with: [],
        }),
        buildBase({
          chapter: 'core',
          files: buildMap({}),
          hasWhole: false,
          slice: undefined,
          with: [],
        }),
      ],
      entries: [
        buildEntry({
          chapter: 'core',
          files: buildMap({}),
          rule: 'r-a',
          slice: undefined,
          with: [],
        }),
        buildEntry({
          chapter: 'core',
          files: buildMap({}),
          rule: 'r-a',
          slice: '_code',
          with: [],
        }),
        buildEntry({
          chapter: 'core',
          files: buildMap({}),
          rule: 'r-a',
          slice: '_other',
          with: [],
        }),
        buildEntry({
          chapter: 'core',
          files: buildMap({}),
          rule: 'r-nope',
          slice: '_other',
          with: [],
        }),
      ],
    };

    // Act
    const findings = listSliceFindings(book, presets);

    // Assert
    expect(findings).toStrictEqual([
      {
        code: FindingCode.RecordMisplaced,
        detail: [
          'r-a',
          FindingReason.ChapterLevel,
        ],
        family: LawFamily.Books,
        subject: 'core/presets/tool.yaml#r-a',
      },
      {
        code: FindingCode.RecordMisplaced,
        detail: [
          'r-a',
          'code',
        ],
        family: LawFamily.Books,
        subject: 'core/_other/presets/tool.yaml#r-a',
      },
      {
        code: FindingCode.RecordMisplaced,
        detail: [
          '*',
          'code',
        ],
        family: LawFamily.Books,
        subject: 'core/_code/presets/tool.yaml#',
      },
    ]);
  });
});

describe('listMisplacedFindings', () => {
  it('should find an entry or a base whose condition is more specific than its chapter', () => {
    // Arrange
    const presets = {
      bases: [
        buildBase({
          chapter: 'core',
          files: buildMap({}),
          hasWhole: false,
          slice: undefined,
          with: [
            'python',
          ],
        }),
        buildBase({
          chapter: 'core',
          files: buildMap({}),
          hasWhole: false,
          slice: '_code',
          with: [
            'python',
          ],
        }),
      ],
      entries: [
        buildEntry({
          chapter: 'core',
          files: buildMap({}),
          rule: 'r-a',
          slice: '_code',
          with: [
            'python',
            'nope',
          ],
        }),
        buildEntry({
          chapter: 'ruff',
          files: buildMap({}),
          rule: 'r-a',
          slice: '_code',
          with: [
            'python',
          ],
        }),
      ],
    };

    // Act
    const findings = listMisplacedFindings(book, presets);

    // Assert
    expect(findings).toStrictEqual([
      {
        code: FindingCode.Misplaced,
        detail: [
          'r-a',
          'core',
          'python',
        ],
        family: LawFamily.Books,
        subject: 'core/_code/presets/tool.yaml#r-a',
      },
      {
        code: FindingCode.Misplaced,
        detail: [
          '*',
          'core',
          'python',
        ],
        family: LawFamily.Books,
        subject: 'core/presets/tool.yaml#python',
      },
    ]);
  });

  it('should find no base whose condition is less specific than its chapter', () => {
    // Arrange
    const presets = {
      bases: [
        buildBase({
          chapter: 'ruff',
          files: buildMap({}),
          hasWhole: false,
          slice: undefined,
          with: [
            'python',
          ],
        }),
      ],
      entries: [],
    };

    // Act
    const findings = listMisplacedFindings(book, presets);

    // Assert
    expect(findings).toStrictEqual([]);
  });
});

describe('listWithImpliedFindings', () => {
  it('should find each condition its chapter or another condition already implies once', () => {
    // Arrange
    const entries = [
      buildEntry({
        chapter: 'ruff',
        files: buildMap({}),
        rule: 'r-a',
        slice: '_code',
        with: [
          'python',
          'ruff',
        ],
      }),
      buildEntry({
        chapter: 'core',
        files: buildMap({}),
        rule: 'r-a',
        slice: '_code',
        with: [
          'ruff',
          'python',
          'toml',
        ],
      }),
    ];

    // Act
    const findings = listWithImpliedFindings(book, entries);

    // Assert
    expect(readMeanings(findings)).toStrictEqual([
      [
        FindingCode.WithImplied,
        'ruff/_code/presets/tool.yaml#r-a',
        'r-a',
        'python',
        'ruff',
      ],
      [
        FindingCode.WithImplied,
        'ruff/_code/presets/tool.yaml#r-a',
        'r-a',
        'ruff',
        'ruff',
      ],
      [
        FindingCode.WithImplied,
        'core/_code/presets/tool.yaml#r-a',
        'r-a',
        'python',
        'ruff',
      ],
    ]);
  });

  it('should find no condition that neither its chapter nor another condition implies', () => {
    // Arrange
    const entries = [
      buildEntry({
        chapter: 'ruff',
        files: buildMap({}),
        rule: 'r-a',
        slice: '_code',
        with: [
          'toml',
        ],
      }),
    ];

    // Act
    const findings = listWithImpliedFindings(book, entries);

    // Assert
    expect(findings).toStrictEqual([]);
  });
});

describe('listEntryNameFindings', () => {
  it('should find each rule, parameter, marker and chapter an entry or a base names that the book lacks', () => {
    // Arrange
    const presets = {
      bases: [
        buildBase({
          chapter: 'core',
          files: buildMap({}),
          hasWhole: false,
          slice: undefined,
          with: [
            'ghost',
          ],
        }),
      ],
      entries: [
        buildEntry({
          chapter: 'core',
          files: buildMap({
            'a.json': buildMap({
              k: `${buildParameter('max-lines')} ${buildParameter('nope')}`,
              l: buildMarker('src-file'),
              m: buildMarker('nope'),
            }),
          }),
          rule: 'r-nope',
          slice: '_code',
          with: [
            'python',
            'gone',
          ],
        }),
      ],
    };

    // Act
    const findings = listEntryNameFindings(book, presets);

    // Assert
    expect(findings).toStrictEqual([
      {
        code: FindingCode.NamesNothing,
        detail: [
          'tool',
          'entry',
          'r-nope',
        ],
        family: LawFamily.Names,
        subject: 'core',
      },
      {
        code: FindingCode.NamesNothing,
        detail: [
          'tool',
          'preset',
          'nope',
        ],
        family: LawFamily.Parameters,
        subject: 'core',
      },
      {
        code: FindingCode.NamesNothing,
        detail: [
          'tool',
          'preset',
          'nope',
        ],
        family: LawFamily.Terms,
        subject: 'core',
      },
      {
        code: FindingCode.NamesNothing,
        detail: [
          'tool',
          'with',
          'gone',
        ],
        family: LawFamily.Names,
        subject: 'core',
      },
      {
        code: FindingCode.NamesNothing,
        detail: [
          'tool',
          'with',
          'ghost',
        ],
        family: LawFamily.Names,
        subject: 'core',
      },
    ]);
  });

  it("should find an entry of a required book's rule that lies outside what its place sees", () => {
    // Arrange
    const joined = buildJoinedPresetBook(
      {
        'book.yaml': {
          yaml: buildMap({
            id: 'std',
            requires: [
              'lib:code',
            ],
          }),
        },
      },
      {
        lib: {
          'book.yaml': {
            yaml: buildMap({
              id: 'lib',
              requires: [],
            }),
          },
          'core/_code/markers.yaml': noMarkers,
          'core/_code/rules/r-in.md': buildRule({
            about: 'code',
            statement: 'Keep it in.',
            with: [],
          }),
          'core/_code/vocabulary.yaml': emptyVocabularyFile,
          'core/_other/markers.yaml': noMarkers,
          'core/_other/rules/r-out.md': buildRule({
            about: 'code',
            statement: 'Keep it out.',
            with: [],
          }),
          'core/_other/vocabulary.yaml': emptyVocabularyFile,
          'core/chapter.yaml': buildChapter([]),
          'core/markers.yaml': noMarkers,
          'core/vocabulary.yaml': emptyVocabularyFile,
        },
      },
    );
    const presets = {
      bases: [],
      entries: [
        buildEntry({
          chapter: 'core',
          files: buildMap({}),
          rule: 'lib/r-in',
          slice: '_code',
          with: [],
        }),
        buildEntry({
          chapter: 'core',
          files: buildMap({}),
          rule: 'lib/r-out',
          slice: '_code',
          with: [],
        }),
        buildEntry({
          chapter: 'core',
          files: buildMap({}),
          rule: 'r-a',
          slice: '_code',
          with: [],
        }),
      ],
    };

    // Act
    const findings = listEntryNameFindings(joined, presets);

    // Assert
    expect(findings).toStrictEqual([
      {
        code: FindingCode.EntryOutsideScope,
        detail: [
          'lib/r-out',
          'lib/core:other',
        ],
        family: LawFamily.Names,
        subject: 'core/_code/presets/tool.yaml#lib/r-out',
      },
    ]);
  });
});

describe('listFileFindings', () => {
  it("should find a file under another chapter's presets and a text that restates the presets layout", () => {
    // Arrange
    const presets = {
      bases: [
        buildBase({
          chapter: 'ruff',
          files: buildMap({
            'a.txt': [
              'see .droneey here',
              3,
            ],
          }),
          hasWhole: false,
          slice: undefined,
          with: [],
        }),
        buildBase({
          chapter: 'ruff',
          files: buildMap({
            'b.txt': '.droneey',
          }),
          hasWhole: false,
          slice: '_code',
          with: [],
        }),
      ],
      entries: [
        buildEntry({
          chapter: 'ruff',
          files: buildMap({
            [`${presetsVariable}/python/x.json !json`]: buildMap({}),
            [`${presetsVariable}/ruff/y.json`]: buildMap({
              '.droneey': buildRegex('.droneey'),
            }),
          }),
          rule: 'r-a',
          slice: '_code',
          with: [],
        }),
      ],
    };

    // Act
    const findings = listFileFindings(presets);

    // Assert
    expect(findings).toStrictEqual([
      {
        code: FindingCode.PresetFileMisplaced,
        detail: [
          'r-a',
          `${presetsVariable}/python/x.json`,
        ],
        family: LawFamily.Books,
        subject: 'ruff/_code/presets/tool.yaml#r-a',
      },
      {
        code: FindingCode.LayoutRestated,
        detail: [
          'entry',
          '.droneey',
          'ruff/_code/presets/tool.yaml#r-a',
        ],
        family: LawFamily.Lints,
        subject: 'r-a',
      },
      {
        code: FindingCode.LayoutRestated,
        detail: [
          'base',
          'see .droneey here',
          'ruff/presets/tool.yaml#',
        ],
        family: LawFamily.Lints,
        subject: 'ruff/presets/tool.yaml#',
      },
    ]);
  });

  it('should show the first 80 characters of a long text that restates the presets layout', () => {
    // Arrange
    const presets = {
      bases: [],
      entries: [
        buildEntry({
          chapter: 'ruff',
          files: buildMap({
            'a.txt': `.droneey ${'x'.repeat(80)}`,
          }),
          rule: 'r-a',
          slice: '_code',
          with: [],
        }),
      ],
    };

    // Act
    const findings = listFileFindings(presets);

    // Assert
    expect(findings).toStrictEqual([
      {
        code: FindingCode.LayoutRestated,
        detail: [
          'entry',
          `.droneey ${'x'.repeat(71)}`,
          'ruff/_code/presets/tool.yaml#r-a',
        ],
        family: LawFamily.Lints,
        subject: 'r-a',
      },
    ]);
  });
});
