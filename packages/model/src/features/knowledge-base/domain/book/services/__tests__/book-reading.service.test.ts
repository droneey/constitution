import { describe, expect, it } from 'bun:test';

import type { ChapterRecord } from '../../../chapter/value-objects';
import { Layer } from '../../../chapter/value-objects';
import type { YamlRead } from '../../../document/value-objects';
import { YamlKind, YamlReadStatus, YamlRefusal } from '../../../document/value-objects';
import { readYamlMap } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { Place } from '../../../record/value-objects';
import { cutRuleFile, RuleSection } from '../../../rule/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import {
  buildBookId,
  buildRequirement,
} from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import type { BookFilesOf } from '../../value-objects/__tests__/read-book.fixtures';
import {
  buildConcept,
  buildReadBook,
  buildYamlFile,
} from '../../value-objects/__tests__/read-book.fixtures';
import { buildVocabulary } from '../../value-objects/__tests__/std-book.fixtures';
import { readDraftedBook } from '../book-reading.service';
import { readBookTree } from '../tree-reading.service';

const RULE_BODY =
  'Keep it.\n\n## Why\n\nIt is kept.\n\n## Examples\n\n```text title="Prefer"\nkept\n```\n';

const RULE_PATH = 'core/_code/rules/keep-it.md';

const ruleFront = readYamlMap(
  '{ level: must, fact-type: code-calls-code, about: { role: caller, concept: code }, with: [], tightens: ~ }',
);

const noMarkers = buildYamlFile('[]');

const emptyVocabulary = buildVocabulary({});

const baseFiles: BookFilesOf = {
  'book.yaml': buildYamlFile('{ id: std, requires: ["base:code", ghost] }'),
  'core/chapter.yaml': buildYamlFile('{ requires: [], sets: {} }'),
  'core/markers.yaml': noMarkers,
  'core/vocabulary.yaml': emptyVocabulary,
};

const sliceFiles: BookFilesOf = {
  'core/_code/markers.yaml': noMarkers,
  'core/_code/vocabulary.yaml': emptyVocabulary,
};

const wholeBook = buildReadBook('std', {
  ...baseFiles,
  ...sliceFiles,
  [RULE_PATH]: {
    rule: {
      body: RULE_BODY,
      front: ruleFront,
    },
  },
  'core/markers.yaml': buildYamlFile(
    '- { id: code.regex, concept: code, host: ~, regex: ts$, pos: [a.ts], neg: [a.md] }',
  ),
  'core/vocabulary.yaml': buildYamlFile(`
    concepts:
      - { id: code, preferred: code, admitted: [], kind-of: ~, part-of: [], with: [], definition: A **code** is a text. }
    fact-types:
      - id: code-calls-code
        reading: <caller> calls <callee>
        roles: [{ id: caller, concept: code }, { id: callee, concept: code }]
        with: []
    parameters: [{ id: width, type: number, default: 2, tighten: ~ }]
  `),
  'languages/@python/@django/chapter.yaml': buildYamlFile(
    '{ requires: [], sets: { width: { value: 4, in: [code] } } }',
  ),
  'languages/@python/@django/markers.yaml': noMarkers,
  'languages/@python/@django/vocabulary.yaml': emptyVocabulary,
  'languages/@python/chapter.yaml': buildYamlFile('{ requires: [], sets: {} }'),
  'languages/@python/markers.yaml': noMarkers,
  'languages/@python/vocabulary.yaml': emptyVocabulary,
});

const buildChapterRecord = (id: string, fields: Partial<ChapterRecord> = {}): ChapterRecord => ({
  id: ChapterId.create(id),
  layer: Layer.Core,
  parent: undefined,
  requires: [],
  sets: new Map(),
  ...fields,
});

const buildFound = (code: FindingCode, subject: string, ...detail: readonly string[]): Finding =>
  prepareFinding(LawFamily.Records, code)(subject, ...detail);

describe('readDraftedBook', () => {
  it.each([
    {
      condition: 'they name a book and a slice of one',
      kept: [
        buildRequirement('base:code'),
        buildRequirement('ghost'),
      ],
      requires: '["base:code", ghost]',
    },
    {
      condition: 'one cannot be read, and is left out',
      kept: [],
      requires: '["Not a book!"]',
    },
  ])('should read the book record and its requirements when $condition', ({ kept, requires }) => {
    // Act
    const read = buildReadBook('std', {
      ...baseFiles,
      'book.yaml': buildYamlFile(`{ id: std, requires: ${requires} }`),
    });

    // Assert
    expect(read.book).toStrictEqual({
      id: buildBookId('std'),
      requires: kept,
    });
  });

  it('should read each chapter at its layer, under its parent, with what it sets', () => {
    // Act
    const { chapters } = wholeBook;

    // Assert
    expect(chapters).toStrictEqual([
      buildChapterRecord('core'),
      buildChapterRecord('python', {
        layer: Layer.Languages,
      }),
      buildChapterRecord('django', {
        layer: Layer.Languages,
        parent: ChapterId.create('python'),
        sets: new Map([
          [
            'width',
            {
              holdsIn: [
                'code',
              ],
              value: 4,
            },
          ],
        ]),
      }),
    ]);
  });

  it('should read every record of the vocabularies, markers and rules, and every place that holds a file, in no context of other books', () => {
    // Act
    const { concepts, context, factTypes, findings, markers, parameters, places, rules } =
      wholeBook;

    // Assert
    expect({
      context,
      findings,
      places: places.map(Place.getName),
      records: [
        concepts,
        factTypes,
        markers,
        parameters,
        rules,
      ].map((records) => records.map(({ id }) => id)),
      statements: rules.map((rule) => rule.statement),
    }).toStrictEqual({
      context: {
        books: [],
        chapters: new Set(),
        rules: [],
        settings: [],
      },
      findings: [],
      places: [
        'core',
        'core:code',
        'python',
        'django',
      ],
      records: [
        [
          'code',
        ],
        [
          'code-calls-code',
        ],
        [
          'code.regex',
        ],
        [
          'width',
        ],
        [
          'keep-it',
        ],
      ],
      statements: [
        'Keep it.',
      ],
    });
  });

  it('should leave out of its presets the test code its markers find, finding only the other files no entry copies', () => {
    // Act
    const { findings, presets } = buildReadBook('std', {
      ...baseFiles,
      'core/markers.yaml': buildYamlFile(
        '- { id: spec.path, concept: spec, glob: ["**/*.test.*"], pos: [a.test.ts], neg: [a.ts] }',
      ),
      'core/presets/plugins/__tests__/a.test.ts': {
        text: 'test',
      },
      'core/presets/plugins/a.ts': {
        text: 'plugin',
      },
      'core/vocabulary.yaml': buildVocabulary({
        concepts: [
          buildConcept({
            id: 'test-code',
          }),
          buildConcept({
            id: 'spec',
            kindOf: 'test-code',
          }),
        ],
      }),
    });

    // Assert
    expect({
      findings,
      uncopied: presets.uncopied,
    }).toStrictEqual({
      findings: [
        prepareFinding(LawFamily.Books, FindingCode.UnknownFile)(
          'core/presets/plugins/a.ts',
          FindingReason.FileNotCopied,
        ),
      ],
      uncopied: [
        'core/presets/plugins/a.ts',
      ],
    });
  });

  it('should read no book record when the book has none', () => {
    // Act
    const read = buildReadBook('std', {
      'core/chapter.yaml': buildYamlFile('{ requires: [], sets: {} }'),
    });

    // Assert
    expect(read.book).toBeUndefined();
  });

  it.each<{
    readonly condition: string;
    readonly files: BookFilesOf;
    readonly findings: readonly Finding[];
  }>([
    {
      condition: 'an unreadable book record',
      files: {
        'book.yaml': {
          unreadable: YamlRefusal.Unparsable,
        },
      },
      findings: [
        buildFound(FindingCode.Unreadable, 'book.yaml', YamlRefusal.Unparsable),
      ],
    },
    {
      condition: 'a book record of no map',
      files: {
        'book.yaml': buildYamlFile('[std]'),
      },
      findings: [
        buildFound(FindingCode.NotRecord, 'book.yaml', YamlKind.List),
      ],
    },
    {
      condition: 'a book record of no id',
      files: {
        'book.yaml': buildYamlFile('{ requires: [] }'),
      },
      findings: [
        buildFound(FindingCode.MissingField, 'book.yaml', 'id'),
      ],
    },
    {
      condition: 'a core that requires a chapter',
      files: {
        'core/chapter.yaml': buildYamlFile('{ requires: [react], sets: {} }'),
      },
      findings: [
        buildFound(FindingCode.BadValue, 'core', FindingReason.CoreRequires, 'requires'),
      ],
    },
    {
      condition: 'a chapter record of no sets',
      files: {
        'core/chapter.yaml': buildYamlFile('{ requires: [] }'),
      },
      findings: [
        buildFound(FindingCode.MissingField, 'core', 'sets'),
      ],
    },
    {
      condition: 'a chapter past core that requires another',
      files: {
        'languages/@python/chapter.yaml': buildYamlFile('{ requires: [core], sets: {} }'),
        'languages/@python/markers.yaml': noMarkers,
        'languages/@python/vocabulary.yaml': emptyVocabulary,
      },
      findings: [],
    },
    {
      condition: 'a setting whose concepts hold a number',
      files: {
        'core/chapter.yaml': buildYamlFile(
          '{ requires: [], sets: { width: { value: 1, in: [1] } } }',
        ),
      },
      findings: [
        buildFound(FindingCode.WrongType, 'core', FindingReason.ConceptsExpected, 'sets.width.in'),
      ],
    },
    {
      condition: 'a vocabulary of no map',
      files: {
        'core/vocabulary.yaml': buildYamlFile('[]'),
      },
      findings: [
        buildFound(FindingCode.NotRecord, 'core/vocabulary.yaml', YamlKind.List),
      ],
    },
    {
      condition: 'an unreadable vocabulary',
      files: {
        'core/vocabulary.yaml': {
          unreadable: YamlRefusal.TooDeep,
        },
      },
      findings: [
        buildFound(FindingCode.Unreadable, 'core/vocabulary.yaml', YamlRefusal.TooDeep),
      ],
    },
    {
      condition: 'a vocabulary whose concepts are no list',
      files: {
        'core/vocabulary.yaml': buildVocabulary({
          concepts: 'code',
        }),
      },
      findings: [
        buildFound(
          FindingCode.WrongType,
          'core/vocabulary.yaml',
          FindingReason.ListExpected,
          'concepts',
        ),
        buildFound(FindingCode.NotList, 'core/vocabulary.yaml:concepts', YamlKind.Text),
      ],
    },
    {
      condition: 'two concepts of one id',
      files: {
        'core/vocabulary.yaml': buildVocabulary({
          concepts: [
            buildConcept({
              id: 'code',
            }),
            buildConcept({
              id: 'code',
            }),
          ],
        }),
      },
      findings: [
        buildFound(FindingCode.DuplicateId, 'code', 'core/vocabulary.yaml:concepts#2'),
      ],
    },
    {
      condition: 'unreadable markers',
      files: {
        'core/markers.yaml': {
          unreadable: YamlRefusal.Unparsable,
        },
      },
      findings: [
        buildFound(FindingCode.Unreadable, 'core/markers.yaml', YamlRefusal.Unparsable),
      ],
    },
    {
      condition: 'a marker of no map',
      files: {
        'core/markers.yaml': buildYamlFile('[code]'),
      },
      findings: [
        buildFound(FindingCode.NotRecord, 'core/markers.yaml#1', YamlKind.Text),
      ],
    },
    {
      condition: 'a rule whose front matter is no map',
      files: {
        ...sliceFiles,
        [RULE_PATH]: {
          rule: {
            body: RULE_BODY,
            front: [],
          },
        },
      },
      findings: [
        buildFound(FindingCode.NotRecord, 'keep-it', YamlKind.List),
      ],
    },
    {
      condition: 'a rule of no Why and no Examples',
      files: {
        ...sliceFiles,
        [RULE_PATH]: {
          rule: {
            body: 'Keep it.\n',
            front: ruleFront,
          },
        },
      },
      findings: [
        buildFound(FindingCode.MissingSection, 'keep-it', RuleSection.Why),
        buildFound(FindingCode.MissingSection, 'keep-it', RuleSection.Examples),
      ],
    },
  ])('should find what a book breaks when it holds $condition', ({ files, findings }) => {
    // Act
    const read = buildReadBook('std', {
      ...baseFiles,
      ...files,
    });

    // Assert
    expect(read.findings).toStrictEqual(findings);
  });

  it('should find a chapter record of no map, and read no chapter of it', () => {
    // Act
    const { chapters, findings } = buildReadBook('std', {
      ...baseFiles,
      'core/chapter.yaml': buildYamlFile('[]'),
    });

    // Assert
    expect({
      chapters,
      findings,
    }).toStrictEqual({
      chapters: [],
      findings: [
        buildFound(FindingCode.NotRecord, 'core', YamlKind.List),
      ],
    });
  });

  it('should keep only the settings written as a value and a list of concepts', () => {
    // Act
    const { chapters, findings } = buildReadBook('std', {
      ...baseFiles,
      'core/chapter.yaml': buildYamlFile(`
        requires: []
        sets:
          bare: x
          more: { value: 1, in: [], more: 1 }
          noIn: { value: 1 }
          noValue: { in: [] }
          wrongIn: { value: 1, in: code }
      `),
    });

    // Assert
    expect({
      chapters,
      findings,
    }).toStrictEqual({
      chapters: [
        buildChapterRecord('core', {
          sets: new Map([
            [
              'more',
              {
                holdsIn: [],
                value: 1,
              },
            ],
          ]),
        }),
      ],
      findings: [
        buildFound(FindingCode.WrongType, 'core', FindingReason.SetItemExpected, 'sets.bare'),
        buildFound(FindingCode.ExtraField, 'core', 'sets.more.more'),
        buildFound(FindingCode.MissingField, 'core', 'sets.noIn.in'),
        buildFound(FindingCode.MissingField, 'core', 'sets.noValue.value'),
        buildFound(
          FindingCode.WrongType,
          'core',
          FindingReason.ConceptsExpected,
          'sets.wrongIn.in',
        ),
      ],
    });
  });

  it.each<{
    readonly condition: string;
    readonly decoded: ReadonlyMap<string, YamlRead>;
    readonly findings: readonly Finding[];
  }>([
    {
      condition: 'no front matter is read',
      decoded: new Map(),
      findings: [],
    },
    {
      condition: 'its front matter cannot be read',
      decoded: new Map([
        [
          RULE_PATH,
          {
            cause: YamlRefusal.KeyNotScalar,
            status: YamlReadStatus.Refused,
          },
        ],
      ]),
      findings: [
        buildFound(FindingCode.Unreadable, 'keep-it', YamlRefusal.KeyNotScalar),
      ],
    },
  ])('should read no rule of a front matter when $condition', ({ decoded, findings }) => {
    // Arrange
    const tree = readBookTree('std', [
      ...Object.keys(baseFiles),
      ...Object.keys(sliceFiles),
      RULE_PATH,
    ]);
    const parts = cutRuleFile(`---\nfront: matter\n---\n\n${RULE_BODY}`);

    // Act
    const read = readDraftedBook(
      {
        decoding: [],
        rules: tree.files
          .filter((file) => file.path === RULE_PATH)
          .map((file) => ({
            file,
            parts,
          })),
        texts: new Map(),
        tree,
      },
      decoded,
    );

    // Assert
    expect({
      findings: read.findings,
      rules: read.rules,
    }).toStrictEqual({
      findings,
      rules: [],
    });
  });
});
