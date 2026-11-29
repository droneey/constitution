import { describe, expect, it } from 'bun:test';

import { mapOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import { writeVariable } from '../../../document/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import {
  markerOf,
  parameterOf,
  regexOf,
} from '../../value-objects/__tests__/preset-settings.fixtures';
import { listBasesFindings } from '../base-laws.service';
import {
  baseOf,
  chapterOf,
  emptyVocabularyFile,
  entryOf,
  joinedPresetBookOf,
  noMarkers,
  presetBookOf,
} from './preset-laws.fixtures';

const RUFF_BASE = 'ruff/presets/tool.yaml#python';

const ruffChapter = {
  yaml: mapOf({
    requires: [
      'python',
    ],
    sets: mapOf({
      'max-lines': mapOf({
        in: [],
        value: 120,
      }),
    }),
  }),
};

const book = presetBookOf({
  'implementations/@ruff/chapter.yaml': ruffChapter,
});

const literalBook = joinedPresetBookOf(
  {
    'book.yaml': {
      yaml: mapOf({
        id: 'std',
        requires: [
          'lib/_code',
        ],
      }),
    },
    'core/_code/vocabulary.yaml': {
      yaml: mapOf({
        concepts: [],
        'fact-types': [],
        parameters: [
          mapOf({
            default: 77,
            id: 'z-width',
            tighten: 'lower',
            type: 'number',
          }),
          mapOf({
            default: 77,
            id: 'a-width',
            tighten: 'lower',
            type: 'number',
          }),
          mapOf({
            default: 'true',
            id: 'flag-word',
            tighten: undefined,
            type: 'text',
          }),
        ],
      }),
    },
    'implementations/@ruff/chapter.yaml': ruffChapter,
    'languages/@toml/vocabulary.yaml': {
      yaml: mapOf({
        concepts: [],
        'fact-types': [],
        parameters: [
          mapOf({
            default: 99,
            id: 'toml-width',
            tighten: 'lower',
            type: 'number',
          }),
        ],
      }),
    },
  },
  {
    lib: {
      'book.yaml': {
        yaml: mapOf({
          id: 'lib',
          requires: [],
        }),
      },
      'core/_code/markers.yaml': noMarkers,
      'core/_code/vocabulary.yaml': emptyVocabularyFile,
      'core/chapter.yaml': chapterOf([]),
      'core/markers.yaml': noMarkers,
      'core/vocabulary.yaml': {
        yaml: mapOf({
          concepts: [],
          'fact-types': [],
          parameters: [
            mapOf({
              default: 98,
              id: 'width',
              tighten: 'lower',
              type: 'number',
            }),
          ],
        }),
      },
    },
  },
);

const findingOf = (code: FindingCode, detail: readonly string[]): Finding => ({
  code,
  detail,
  family: LawFamily.Presets,
  subject: RUFF_BASE,
});

describe('listBasesFindings', () => {
  it("should find what a base reads, the leaves a rule's entry holds, its literals and its whole", () => {
    // Arrange
    const presets = {
      bases: [
        baseOf({
          chapter: 'ruff',
          files: mapOf({
            'ruff.toml': mapOf({
              'line-length': 120,
              a3: parameterOf('max-lines'),
              inside: regexOf(markerOf('src-file')),
              g2: 7,
              inc: [
                '**/vendored',
              ],
              lit: [
                '!**/*.gen',
              ],
              g5: [
                3,
              ],
              folder: 'shared',
              keep: [
                'ka',
              ],
              flag: true,
            }),
          }),
          hasWhole: true,
          slice: undefined,
          with: [
            'python',
          ],
        }),
        baseOf({
          chapter: 'ruff',
          files: mapOf({
            'ruff.toml': mapOf({
              g2: 7,
            }),
          }),
          hasWhole: true,
          slice: '_code',
          with: [],
        }),
      ],
      entries: [
        entryOf({
          chapter: 'ruff',
          files: mapOf({
            'ruff.toml': mapOf({
              g2: 1,
              g5: 2,
              inc: [
                '**/third',
              ],
              lit: [
                '**/*.x',
              ],
              other: regexOf([
                'a',
              ]),
            }),
          }),
          rule: 'r-a',
          slice: '_code',
          with: [],
        }),
      ],
      names: new Set([
        'folder-name',
      ]),
    };

    // Act
    const found = listBasesFindings(book, presets);

    // Assert
    expect(found).toStrictEqual({
      findings: [
        findingOf(FindingCode.BaseReadsRecord, [
          'parameter',
          'max-lines',
        ]),
        findingOf(FindingCode.BaseReadsRecord, [
          'marker',
          'src-file',
        ]),
        findingOf(FindingCode.BaseReadsRecord, [
          'regex',
          JSON.stringify(markerOf('src-file')),
        ]),
        findingOf(FindingCode.BaseLeafHeldByRule, [
          'ruff.toml:g2',
          'r-a',
        ]),
        findingOf(FindingCode.BaseLeafHeldByRule, [
          'ruff.toml:lit',
          'r-a',
        ]),
        findingOf(FindingCode.BaseLeafHeldByRule, [
          'ruff.toml:g5',
          'r-a',
        ]),
        findingOf(FindingCode.BaseLiteralIsParameter, [
          'max-lines',
          '120',
          'ruff.toml:line-length',
        ]),
        findingOf(FindingCode.BaseLiteralIsParameter, [
          'keep-list',
          'ka',
          'ruff.toml:keep',
        ]),
        findingOf(FindingCode.BaseHoldsWhole, [
          'ruff',
        ]),
      ],
      notes: [
        findingOf(FindingCode.BaseLiteralIsName, [
          'folder-name',
          'shared',
          'ruff.toml:folder',
        ]),
      ],
    });
  });

  it("should write a tagged literal by its value's text", () => {
    // Arrange
    const presets = {
      bases: [
        baseOf({
          chapter: 'ruff',
          files: mapOf({
            'ruff.toml': mapOf({
              'line-length': {
                tag: 'default',
                value: 120,
              },
            }),
          }),
          hasWhole: false,
          slice: undefined,
          with: [
            'python',
          ],
        }),
      ],
      entries: [],
      names: new Set<string>(),
    };

    // Act
    const found = listBasesFindings(book, presets);

    // Assert
    expect(found).toStrictEqual({
      findings: [
        findingOf(FindingCode.BaseLiteralIsParameter, [
          'max-lines',
          '120',
          'ruff.toml:line-length',
        ]),
      ],
      notes: [],
    });
  });

  it('should find two bases that write a leaf apart when neither one’s conditions strictly hold the other’s', () => {
    // Arrange
    const presets = {
      bases: [
        baseOf({
          chapter: 'python',
          files: mapOf({
            'two.toml': mapOf({
              y: 'tabs',
              z: [
                1,
              ],
            }),
          }),
          hasWhole: false,
          slice: undefined,
          with: [],
        }),
        baseOf({
          chapter: 'toml',
          files: mapOf({
            'two.toml': mapOf({
              y: 'spaces',
              z: [
                2,
              ],
            }),
          }),
          hasWhole: false,
          slice: undefined,
          with: [],
        }),
        baseOf({
          chapter: 'python',
          files: mapOf({
            'two.toml': mapOf({
              y: 'mixed',
            }),
          }),
          hasWhole: false,
          slice: undefined,
          with: [
            'toml',
          ],
        }),
        baseOf({
          chapter: 'toml',
          files: mapOf({
            'two.toml': mapOf({
              y: 'spaces',
            }),
          }),
          hasWhole: false,
          slice: undefined,
          with: [],
        }),
      ],
      entries: [],
      names: new Set<string>(),
    };

    // Act
    const found = listBasesFindings(book, presets);

    // Assert
    expect(found).toStrictEqual({
      findings: [
        {
          code: FindingCode.BaseClash,
          detail: [
            'toml/presets/tool.yaml#',
            'two.toml:y',
          ],
          family: LawFamily.Presets,
          subject: 'python/presets/tool.yaml#',
        },
      ],
      notes: [],
    });
  });

  it('should list what a base reads, the rules that hold a leaf and the parameters a literal writes in code-point order', () => {
    // Arrange
    const presets = {
      bases: [
        baseOf({
          chapter: 'ruff',
          files: mapOf({
            'ruff.toml': mapOf({
              h: 1,
              k: `${parameterOf('keep-list')} ${parameterOf('folder-name')}`,
              m: [
                markerOf('src-file'),
                markerOf('code'),
              ],
              w: 77,
            }),
          }),
          hasWhole: false,
          slice: undefined,
          with: [
            'python',
          ],
        }),
      ],
      entries: [
        entryOf({
          chapter: 'ruff',
          files: mapOf({
            'ruff.toml': mapOf({
              h: 2,
            }),
          }),
          rule: 'r-b',
          slice: '_code',
          with: [],
        }),
        entryOf({
          chapter: 'ruff',
          files: mapOf({
            'ruff.toml': mapOf({
              h: 3,
            }),
          }),
          rule: 'r-a',
          slice: '_code',
          with: [],
        }),
      ],
      names: new Set<string>(),
    };

    // Act
    const found = listBasesFindings(literalBook, presets);

    // Assert
    expect(found).toStrictEqual({
      findings: [
        findingOf(FindingCode.BaseReadsRecord, [
          'parameter',
          'folder-name',
        ]),
        findingOf(FindingCode.BaseReadsRecord, [
          'parameter',
          'keep-list',
        ]),
        findingOf(FindingCode.BaseReadsRecord, [
          'marker',
          'code',
        ]),
        findingOf(FindingCode.BaseReadsRecord, [
          'marker',
          'src-file',
        ]),
        findingOf(FindingCode.BaseLeafHeldByRule, [
          'ruff.toml:h',
          'r-a',
        ]),
        findingOf(FindingCode.BaseLeafHeldByRule, [
          'ruff.toml:h',
          'r-b',
        ]),
        findingOf(FindingCode.BaseLiteralIsParameter, [
          'a-width',
          '77',
          'ruff.toml:w',
        ]),
        findingOf(FindingCode.BaseLiteralIsParameter, [
          'z-width',
          '77',
          'ruff.toml:w',
        ]),
      ],
      notes: [],
    });
  });

  it("should find no literal of another kind than a parameter's value, of a chapter the base never holds or of a required book, a base of a chapter the book lacks included", () => {
    // Arrange
    const presets = {
      bases: [
        baseOf({
          chapter: 'ruff',
          files: mapOf({
            'ruff.toml': mapOf({
              flag: true,
              'line-length': '120',
              lib: 98,
              toml: 99,
            }),
          }),
          hasWhole: false,
          slice: undefined,
          with: [
            'python',
          ],
        }),
        baseOf({
          chapter: 'nope',
          files: mapOf({
            'nope.toml': mapOf({
              width: 99,
            }),
          }),
          hasWhole: false,
          slice: undefined,
          with: [],
        }),
      ],
      entries: [],
      names: new Set<string>(),
    };

    // Act
    const found = listBasesFindings(literalBook, presets);

    // Assert
    expect(found).toStrictEqual({
      findings: [],
      notes: [],
    });
  });

  it('should find each pair of bases that write a leaf apart, named by the file that sorts first', () => {
    // Arrange
    const presets = {
      bases: [
        baseOf({
          chapter: 'toml',
          files: mapOf({
            'two.toml': mapOf({
              y: 'spaces',
            }),
          }),
          hasWhole: false,
          slice: undefined,
          with: [],
        }),
        baseOf({
          chapter: 'python',
          files: mapOf({
            'two.toml': mapOf({
              y: 'tabs',
            }),
          }),
          hasWhole: false,
          slice: undefined,
          with: [],
        }),
        baseOf({
          chapter: 'toml',
          files: mapOf({
            'two.toml': mapOf({
              y: 'mixed',
            }),
          }),
          hasWhole: false,
          slice: undefined,
          with: [
            'toml',
          ],
        }),
      ],
      entries: [],
      names: new Set<string>(),
    };

    // Act
    const found = listBasesFindings(book, presets);

    // Assert
    expect(found).toStrictEqual({
      findings: [
        {
          code: FindingCode.BaseClash,
          detail: [
            'toml/presets/tool.yaml#',
            'two.toml:y',
          ],
          family: LawFamily.Presets,
          subject: 'python/presets/tool.yaml#',
        },
        {
          code: FindingCode.BaseClash,
          detail: [
            'toml/presets/tool.yaml#toml',
            'two.toml:y',
          ],
          family: LawFamily.Presets,
          subject: 'toml/presets/tool.yaml#',
        },
        {
          code: FindingCode.BaseClash,
          detail: [
            'toml/presets/tool.yaml#toml',
            'two.toml:y',
          ],
          family: LawFamily.Presets,
          subject: 'python/presets/tool.yaml#',
        },
      ],
      notes: [],
    });
  });

  it('should find a clash of a leaf written from a unit start and without one once, by the first name', () => {
    // Arrange
    const presets = {
      bases: [
        baseOf({
          chapter: 'python',
          files: mapOf({
            [`${writeVariable('unit.top')}/two.toml`]: mapOf({
              y: 'tabs',
            }),
          }),
          hasWhole: false,
          slice: undefined,
          with: [],
        }),
        baseOf({
          chapter: 'toml',
          files: mapOf({
            'two.toml': mapOf({
              y: 'spaces',
            }),
          }),
          hasWhole: false,
          slice: undefined,
          with: [],
        }),
      ],
      entries: [],
      names: new Set<string>(),
    };

    // Act
    const found = listBasesFindings(book, presets);

    // Assert
    expect(found).toStrictEqual({
      findings: [
        {
          code: FindingCode.BaseClash,
          detail: [
            'toml/presets/tool.yaml#',
            `${writeVariable('unit.top')}/two.toml:y`,
          ],
          family: LawFamily.Presets,
          subject: 'python/presets/tool.yaml#',
        },
      ],
      notes: [],
    });
  });
});
