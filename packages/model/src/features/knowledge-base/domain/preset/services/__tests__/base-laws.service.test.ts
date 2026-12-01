import { describe, expect, it } from 'bun:test';

import { buildMap } from '../../../book/value-objects/__tests__/read-book.fixtures';
import { writeVariable } from '../../../document/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import {
  buildMarker,
  buildParameter,
  buildRegex,
} from '../../value-objects/__tests__/preset-settings.fixtures';
import { listBasesFindings } from '../base-laws.service';
import {
  buildBase,
  buildChapter,
  buildEntry,
  buildJoinedPresetBook,
  buildPresetBook,
  emptyVocabularyFile,
  noMarkers,
} from './preset-laws.fixtures';

const RUFF_BASE = 'ruff/presets/tool.yaml#python';

const ruffChapter = {
  yaml: buildMap({
    requires: [
      'python',
    ],
    sets: buildMap({
      'max-lines': buildMap({
        in: [],
        value: 120,
      }),
    }),
  }),
};

const book = buildPresetBook({
  'implementations/@ruff/chapter.yaml': ruffChapter,
});

const literalBook = buildJoinedPresetBook(
  {
    'book.yaml': {
      yaml: buildMap({
        id: 'std',
        requires: [
          'lib:code',
        ],
      }),
    },
    'core/_code/vocabulary.yaml': {
      yaml: buildMap({
        concepts: [],
        'fact-types': [],
        parameters: [
          buildMap({
            default: 77,
            id: 'z-width',
            tighten: 'lower',
            type: 'number',
          }),
          buildMap({
            default: 77,
            id: 'a-width',
            tighten: 'lower',
            type: 'number',
          }),
          buildMap({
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
      yaml: buildMap({
        concepts: [],
        'fact-types': [],
        parameters: [
          buildMap({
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
        yaml: buildMap({
          id: 'lib',
          requires: [],
        }),
      },
      'core/_code/markers.yaml': noMarkers,
      'core/_code/vocabulary.yaml': emptyVocabularyFile,
      'core/chapter.yaml': buildChapter([]),
      'core/markers.yaml': noMarkers,
      'core/vocabulary.yaml': {
        yaml: buildMap({
          concepts: [],
          'fact-types': [],
          parameters: [
            buildMap({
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

const createFinding = (code: FindingCode, detail: readonly string[]): Finding => ({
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
        buildBase({
          chapter: 'ruff',
          files: buildMap({
            'ruff.toml': buildMap({
              'line-length': 120,
              a3: buildParameter('max-lines'),
              inside: buildRegex(buildMarker('src-file')),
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
        buildBase({
          chapter: 'ruff',
          files: buildMap({
            'ruff.toml': buildMap({
              g2: 7,
            }),
          }),
          hasWhole: true,
          slice: '_code',
          with: [],
        }),
      ],
      entries: [
        buildEntry({
          chapter: 'ruff',
          files: buildMap({
            'ruff.toml': buildMap({
              g2: 1,
              g5: 2,
              inc: [
                '**/third',
              ],
              lit: [
                '**/*.x',
              ],
              other: buildRegex([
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
        createFinding(FindingCode.BaseReadsRecord, [
          'parameter',
          'max-lines',
        ]),
        createFinding(FindingCode.BaseReadsRecord, [
          'marker',
          'src-file',
        ]),
        createFinding(FindingCode.BaseReadsRecord, [
          'regex',
          JSON.stringify(buildMarker('src-file')),
        ]),
        createFinding(FindingCode.BaseLeafHeldByRule, [
          'ruff.toml:g2',
          'r-a',
        ]),
        createFinding(FindingCode.BaseLeafHeldByRule, [
          'ruff.toml:lit',
          'r-a',
        ]),
        createFinding(FindingCode.BaseLeafHeldByRule, [
          'ruff.toml:g5',
          'r-a',
        ]),
        createFinding(FindingCode.BaseLiteralIsParameter, [
          'max-lines',
          '120',
          'ruff.toml:line-length',
        ]),
        createFinding(FindingCode.BaseLiteralIsParameter, [
          'keep-list',
          'ka',
          'ruff.toml:keep',
        ]),
        createFinding(FindingCode.BaseHoldsWhole, [
          'ruff',
        ]),
      ],
      notes: [
        createFinding(FindingCode.BaseLiteralIsName, [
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
        buildBase({
          chapter: 'ruff',
          files: buildMap({
            'ruff.toml': buildMap({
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
        createFinding(FindingCode.BaseLiteralIsParameter, [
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
        buildBase({
          chapter: 'python',
          files: buildMap({
            'two.toml': buildMap({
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
        buildBase({
          chapter: 'toml',
          files: buildMap({
            'two.toml': buildMap({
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
        buildBase({
          chapter: 'python',
          files: buildMap({
            'two.toml': buildMap({
              y: 'mixed',
            }),
          }),
          hasWhole: false,
          slice: undefined,
          with: [
            'toml',
          ],
        }),
        buildBase({
          chapter: 'toml',
          files: buildMap({
            'two.toml': buildMap({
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
        buildBase({
          chapter: 'ruff',
          files: buildMap({
            'ruff.toml': buildMap({
              h: 1,
              k: `${buildParameter('keep-list')} ${buildParameter('folder-name')}`,
              m: [
                buildMarker('src-file'),
                buildMarker('code'),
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
        buildEntry({
          chapter: 'ruff',
          files: buildMap({
            'ruff.toml': buildMap({
              h: 2,
            }),
          }),
          rule: 'r-b',
          slice: '_code',
          with: [],
        }),
        buildEntry({
          chapter: 'ruff',
          files: buildMap({
            'ruff.toml': buildMap({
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
        createFinding(FindingCode.BaseReadsRecord, [
          'parameter',
          'folder-name',
        ]),
        createFinding(FindingCode.BaseReadsRecord, [
          'parameter',
          'keep-list',
        ]),
        createFinding(FindingCode.BaseReadsRecord, [
          'marker',
          'code',
        ]),
        createFinding(FindingCode.BaseReadsRecord, [
          'marker',
          'src-file',
        ]),
        createFinding(FindingCode.BaseLeafHeldByRule, [
          'ruff.toml:h',
          'r-a',
        ]),
        createFinding(FindingCode.BaseLeafHeldByRule, [
          'ruff.toml:h',
          'r-b',
        ]),
        createFinding(FindingCode.BaseLiteralIsParameter, [
          'a-width',
          '77',
          'ruff.toml:w',
        ]),
        createFinding(FindingCode.BaseLiteralIsParameter, [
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
        buildBase({
          chapter: 'ruff',
          files: buildMap({
            'ruff.toml': buildMap({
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
        buildBase({
          chapter: 'nope',
          files: buildMap({
            'nope.toml': buildMap({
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
        buildBase({
          chapter: 'toml',
          files: buildMap({
            'two.toml': buildMap({
              y: 'spaces',
            }),
          }),
          hasWhole: false,
          slice: undefined,
          with: [],
        }),
        buildBase({
          chapter: 'python',
          files: buildMap({
            'two.toml': buildMap({
              y: 'tabs',
            }),
          }),
          hasWhole: false,
          slice: undefined,
          with: [],
        }),
        buildBase({
          chapter: 'toml',
          files: buildMap({
            'two.toml': buildMap({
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
        buildBase({
          chapter: 'python',
          files: buildMap({
            [`${writeVariable('unit.top')}/two.toml`]: buildMap({
              y: 'tabs',
            }),
          }),
          hasWhole: false,
          slice: undefined,
          with: [],
        }),
        buildBase({
          chapter: 'toml',
          files: buildMap({
            'two.toml': buildMap({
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
