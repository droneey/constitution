import { describe, expect, it } from 'bun:test';

import { buildYamlFile } from '../../../book/value-objects/__tests__/read-book.fixtures';
import { buildVocabulary } from '../../../book/value-objects/__tests__/std-book.fixtures';
import { readYamlMap } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import type { Finding } from '../../../finding/value-objects';
import { createFinding, FindingCode, LawFamily } from '../../../finding/value-objects';
import type { PresetBase } from '../../value-objects';
import { listBasesFindings } from '../base-laws.service';
import {
  buildBase,
  buildEntry,
  buildJoinedPresetBook,
  buildPresetBook,
} from './preset-laws.fixtures';

const RUFF_BASE = 'ruff/presets/tool.yaml#python';

const PYTHON_BASE = 'python/presets/tool.yaml#';

const TOML_BASE = 'toml/presets/tool.yaml#';

const ruffChapter = buildYamlFile(
  '{ requires: [python], sets: { max-lines: { in: [], value: 120 } } }',
);

const book = buildPresetBook({
  'implementations/@ruff/chapter.yaml': ruffChapter,
});

const literalBook = buildJoinedPresetBook(
  {
    'core/_code/vocabulary.yaml': buildVocabulary(`
      parameters:
        - { id: z-width, type: number, default: 77, tighten: lower }
        - { id: a-width, type: number, default: 77, tighten: lower }
        - { id: flag-word, type: text, default: "true", tighten: ~ }
    `),
    'implementations/@ruff/chapter.yaml': ruffChapter,
    'languages/@toml/vocabulary.yaml': buildVocabulary(
      'parameters: [{ id: toml-width, type: number, default: 99, tighten: lower }]',
    ),
  },
  {
    'core/vocabulary.yaml': buildVocabulary(
      'parameters: [{ id: width, type: number, default: 98, tighten: lower }]',
    ),
  },
);

const noPresets = {
  bases: [],
  entries: [],
  names: new Set<string>(),
};

const buildRuffBase = (files: string): PresetBase =>
  buildBase({
    chapter: 'ruff',
    files: readYamlMap(files),
    with: [
      'python',
    ],
  });

const buildPlainBase = (chapter: string, files: string): PresetBase =>
  buildBase({
    chapter,
    files: readYamlMap(files),
  });

const buildBaseFinding = (
  code: FindingCode,
  subject: string,
  ...detail: readonly string[]
): Finding =>
  createFinding(LawFamily.Presets, code, {
    detail,
    subject,
  });

describe('listBasesFindings', () => {
  it("should find what a base reads, the leaves a rule's entry holds, its literals and its whole", () => {
    // Arrange
    const presets = {
      bases: [
        {
          ...buildRuffBase(`
            ruff.toml:
              line-length: 120
              a3: \${parameter.max-lines}
              inside: !regex \${marker.src-file}
              g2: 7
              inc: ["**/vendored"]
              lit: ["!**/*.gen"]
              g5: [3]
              folder: shared
              keep: [ka]
              flag: true
          `),
          hasWhole: true,
        },
        buildBase({
          chapter: 'ruff',
          files: readYamlMap('ruff.toml: { g2: 7 }'),
          hasWhole: true,
          slice: '_code',
        }),
      ],
      entries: [
        buildEntry({
          chapter: 'ruff',
          files: readYamlMap(
            'ruff.toml: { g2: 1, g5: 2, inc: ["**/third"], lit: ["**/*.x"], other: !regex [a] }',
          ),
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
        buildBaseFinding(FindingCode.BaseReadsRecord, RUFF_BASE, 'parameter', 'max-lines'),
        buildBaseFinding(FindingCode.BaseReadsRecord, RUFF_BASE, 'marker', 'src-file'),
        buildBaseFinding(FindingCode.BaseReadsRecord, RUFF_BASE, 'regex', `"\${marker.src-file}"`),
        buildBaseFinding(FindingCode.BaseLeafHeldByRule, RUFF_BASE, 'ruff.toml:g2', 'r-a'),
        buildBaseFinding(FindingCode.BaseLeafHeldByRule, RUFF_BASE, 'ruff.toml:lit', 'r-a'),
        buildBaseFinding(FindingCode.BaseLeafHeldByRule, RUFF_BASE, 'ruff.toml:g5', 'r-a'),
        buildBaseFinding(
          FindingCode.BaseLiteralIsParameter,
          RUFF_BASE,
          'max-lines',
          '120',
          'ruff.toml:line-length',
        ),
        buildBaseFinding(
          FindingCode.BaseLiteralIsParameter,
          RUFF_BASE,
          'keep-list',
          'ka',
          'ruff.toml:keep',
        ),
        buildBaseFinding(FindingCode.BaseHoldsWhole, RUFF_BASE, 'ruff'),
      ],
      notes: [
        buildBaseFinding(
          FindingCode.BaseLiteralIsName,
          RUFF_BASE,
          'folder-name',
          'shared',
          'ruff.toml:folder',
        ),
      ],
    });
  });

  it("should write a tagged literal by its value's text", () => {
    // Arrange
    const presets = {
      ...noPresets,
      bases: [
        {
          ...buildRuffBase('{}'),
          files: new Map([
            [
              'ruff.toml',
              new Map([
                [
                  'line-length',
                  {
                    tag: 'default',
                    value: 120,
                  },
                ],
              ]),
            ],
          ]),
        },
      ],
    };

    // Act
    const found = listBasesFindings(book, presets);

    // Assert
    expect(found).toStrictEqual({
      findings: [
        buildBaseFinding(
          FindingCode.BaseLiteralIsParameter,
          RUFF_BASE,
          'max-lines',
          '120',
          'ruff.toml:line-length',
        ),
      ],
      notes: [],
    });
  });

  it('should find two bases that write a leaf apart when neither one’s conditions strictly hold the other’s', () => {
    // Arrange
    const presets = {
      ...noPresets,
      bases: [
        buildPlainBase('python', 'two.toml: { y: tabs, z: [1] }'),
        buildPlainBase('toml', 'two.toml: { y: spaces, z: [2] }'),
        buildBase({
          chapter: 'python',
          files: readYamlMap('two.toml: { y: mixed }'),
          with: [
            'toml',
          ],
        }),
        buildPlainBase('toml', 'two.toml: { y: spaces }'),
      ],
    };

    // Act
    const found = listBasesFindings(book, presets);

    // Assert
    expect(found).toStrictEqual({
      findings: [
        buildBaseFinding(FindingCode.BaseClash, PYTHON_BASE, TOML_BASE, 'two.toml:y'),
      ],
      notes: [],
    });
  });

  it('should list what a base reads, the rules that hold a leaf and the parameters a literal writes in code-point order', () => {
    // Arrange
    const presets = {
      ...noPresets,
      bases: [
        buildRuffBase(`
          ruff.toml:
            h: 1
            k: \${parameter.keep-list} \${parameter.folder-name}
            m: ["\${marker.src-file}", "\${marker.code}"]
            w: 77
        `),
      ],
      entries: [
        buildEntry({
          chapter: 'ruff',
          files: readYamlMap('ruff.toml: { h: 2 }'),
          rule: 'r-b',
        }),
        buildEntry({
          chapter: 'ruff',
          files: readYamlMap('ruff.toml: { h: 3 }'),
        }),
      ],
    };

    // Act
    const found = listBasesFindings(literalBook, presets);

    // Assert
    expect(found).toStrictEqual({
      findings: [
        buildBaseFinding(FindingCode.BaseReadsRecord, RUFF_BASE, 'parameter', 'folder-name'),
        buildBaseFinding(FindingCode.BaseReadsRecord, RUFF_BASE, 'parameter', 'keep-list'),
        buildBaseFinding(FindingCode.BaseReadsRecord, RUFF_BASE, 'marker', 'code'),
        buildBaseFinding(FindingCode.BaseReadsRecord, RUFF_BASE, 'marker', 'src-file'),
        buildBaseFinding(FindingCode.BaseLeafHeldByRule, RUFF_BASE, 'ruff.toml:h', 'r-a'),
        buildBaseFinding(FindingCode.BaseLeafHeldByRule, RUFF_BASE, 'ruff.toml:h', 'r-b'),
        buildBaseFinding(
          FindingCode.BaseLiteralIsParameter,
          RUFF_BASE,
          'a-width',
          '77',
          'ruff.toml:w',
        ),
        buildBaseFinding(
          FindingCode.BaseLiteralIsParameter,
          RUFF_BASE,
          'z-width',
          '77',
          'ruff.toml:w',
        ),
      ],
      notes: [],
    });
  });

  it("should find no literal of another kind than a parameter's value, of a chapter the base never holds or of a required book, a base of a chapter the book lacks included", () => {
    // Arrange
    const presets = {
      ...noPresets,
      bases: [
        buildRuffBase('ruff.toml: { flag: true, line-length: "120", lib: 98, toml: 99 }'),
        buildPlainBase('nope', 'nope.toml: { width: 99 }'),
      ],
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
      ...noPresets,
      bases: [
        buildPlainBase('toml', 'two.toml: { y: spaces }'),
        buildPlainBase('python', 'two.toml: { y: tabs }'),
        buildBase({
          chapter: 'toml',
          files: readYamlMap('two.toml: { y: mixed }'),
          with: [
            'toml',
          ],
        }),
      ],
    };

    // Act
    const found = listBasesFindings(book, presets);

    // Assert
    expect(found).toStrictEqual({
      findings: [
        buildBaseFinding(FindingCode.BaseClash, PYTHON_BASE, TOML_BASE, 'two.toml:y'),
        buildBaseFinding(FindingCode.BaseClash, TOML_BASE, `${TOML_BASE}toml`, 'two.toml:y'),
        buildBaseFinding(FindingCode.BaseClash, PYTHON_BASE, `${TOML_BASE}toml`, 'two.toml:y'),
      ],
      notes: [],
    });
  });

  it('should find a clash of a leaf written from a unit start and without one once, by the first name', () => {
    // Arrange
    const presets = {
      ...noPresets,
      bases: [
        buildPlainBase('python', `\${unit.top}/two.toml: { y: tabs }`),
        buildPlainBase('toml', 'two.toml: { y: spaces }'),
      ],
    };

    // Act
    const found = listBasesFindings(book, presets);

    // Assert
    expect(found).toStrictEqual({
      findings: [
        buildBaseFinding(FindingCode.BaseClash, PYTHON_BASE, TOML_BASE, `\${unit.top}/two.toml:y`),
      ],
      notes: [],
    });
  });
});
