import { describe, expect, it } from 'bun:test';

import { Layer } from '../../../chapter/value-objects';
import type { YamlRead } from '../../../document/value-objects';
import { YamlKind, YamlRefusal } from '../../../document/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { cutRuleFile, RuleSection } from '../../../rule/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { bookIdOf } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import type { BookFilesOf } from '../../value-objects/__tests__/read-book.fixtures';
import {
  conceptOf,
  emptyVocabulary,
  mapOf,
  readBookOf,
} from '../../value-objects/__tests__/read-book.fixtures';
import { readDraftedBook } from '../book-reading.service';
import { readTree } from '../tree-reading.service';

const RULE_BODY =
  'Keep it.\n\n## Why\n\nIt is kept.\n\n## Examples\n\n```text title="Prefer"\nkept\n```\n';

const ruleFront = mapOf({
  about: mapOf({
    concept: 'code',
    role: 'caller',
  }),
  'fact-type': 'code-calls-code',
  level: 'must',
  tightens: undefined,
  with: [],
});

const baseFiles: BookFilesOf = {
  'book.yaml': {
    yaml: mapOf({
      id: 'std',
      requires: [
        'base/_code',
        'ghost',
      ],
    }),
  },
  'core/chapter.yaml': {
    yaml: mapOf({
      requires: [],
      sets: mapOf({}),
    }),
  },
  'core/markers.yaml': {
    yaml: [],
  },
  'core/vocabulary.yaml': {
    yaml: emptyVocabulary,
  },
};

const sliceFiles: BookFilesOf = {
  'core/_code/markers.yaml': {
    yaml: [],
  },
  'core/_code/vocabulary.yaml': {
    yaml: emptyVocabulary,
  },
};

const wholeBook = readBookOf('std', {
  ...baseFiles,
  ...sliceFiles,
  'core/_code/rules/keep-it.md': {
    rule: {
      body: RULE_BODY,
      front: ruleFront,
    },
  },
  'core/markers.yaml': {
    yaml: [
      mapOf({
        concept: 'code',
        id: 'code.regex',
        neg: [
          'a.md',
        ],
        pos: [
          'a.ts',
        ],
        regex: 'ts$',
        host: undefined,
      }),
    ],
  },
  'core/vocabulary.yaml': {
    yaml: mapOf({
      concepts: [
        conceptOf({
          id: 'code',
          definition: 'A **code** is a text.',
        }),
      ],
      'fact-types': [
        mapOf({
          id: 'code-calls-code',
          reading: '<caller> calls <callee>',
          roles: [
            mapOf({
              concept: 'code',
              id: 'caller',
            }),
            mapOf({
              concept: 'code',
              id: 'callee',
            }),
          ],
          with: [],
        }),
      ],
      parameters: [
        mapOf({
          default: 2,
          id: 'width',
          tighten: undefined,
          type: 'number',
        }),
      ],
    }),
  },
  'languages/@python/@django/chapter.yaml': {
    yaml: mapOf({
      requires: [],
      sets: mapOf({
        width: mapOf({
          in: [
            'code',
          ],
          value: 4,
        }),
      }),
    }),
  },
  'languages/@python/@django/markers.yaml': {
    yaml: [],
  },
  'languages/@python/@django/vocabulary.yaml': {
    yaml: emptyVocabulary,
  },
  'languages/@python/chapter.yaml': {
    yaml: mapOf({
      requires: [],
      sets: mapOf({}),
    }),
  },
  'languages/@python/markers.yaml': {
    yaml: [],
  },
  'languages/@python/vocabulary.yaml': {
    yaml: emptyVocabulary,
  },
});

const RULE_PATH = 'core/_code/rules/keep-it.md';

const ruleTree = readTree('std', [
  ...Object.keys(baseFiles),
  ...Object.keys(sliceFiles),
  RULE_PATH,
]);

const ruleFile = ruleTree.files.filter((file) => file.path === RULE_PATH);

const readFront = (front: YamlRead | undefined): ReturnType<typeof readDraftedBook> =>
  readDraftedBook(
    {
      decoding: [],
      rules: ruleFile.map((file) => ({
        file,
        parts: cutRuleFile(`---\nfront: matter\n---\n\n${RULE_BODY}`),
      })),
      texts: new Map(),
      tree: ruleTree,
    },
    new Map(
      front === undefined
        ? []
        : [
            [
              RULE_PATH,
              front,
            ],
          ],
    ),
  );

describe('readDraftedBook', () => {
  it('should read the book record and the requirements it names', () => {
    // Act
    const read = readBookOf('std', baseFiles);

    // Assert
    expect(read.book).toStrictEqual({
      id: bookIdOf('std'),
      requires: [
        {
          book: bookIdOf('base'),
          slice: '_code',
        },
        {
          book: bookIdOf('ghost'),
          slice: undefined,
        },
      ],
    });
  });

  it('should read each chapter at its layer, under its parent, with what it sets', () => {
    // Act
    const { chapters } = wholeBook;

    // Assert
    expect(chapters).toStrictEqual([
      {
        id: ChapterId.of('core'),
        layer: Layer.Core,
        parent: undefined,
        requires: [],
        sets: new Map(),
      },
      {
        id: ChapterId.of('python'),
        layer: Layer.Languages,
        parent: undefined,
        requires: [],
        sets: new Map(),
      },
      {
        id: ChapterId.of('django'),
        layer: Layer.Languages,
        parent: ChapterId.of('python'),
        requires: [],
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
      },
    ]);
  });

  it('should read every record of the vocabularies, markers and rules, and every place that holds a file', () => {
    // Act
    const { concepts, factTypes, findings, markers, parameters, places, rules } = wholeBook;

    // Assert
    expect([
      concepts.map((concept) => concept.id),
      factTypes.map((factType) => factType.id),
      markers.map((marker) => marker.id),
      parameters.map((parameter) => parameter.id),
      rules.map((rule) => [
        rule.id,
        rule.statement,
      ]),
      places,
      findings,
    ]).toStrictEqual([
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
        [
          'keep-it',
          'Keep it.',
        ],
      ],
      [
        {
          chapter: ChapterId.of('core'),
          slice: undefined,
        },
        {
          chapter: ChapterId.of('core'),
          slice: '_code',
        },
        {
          chapter: ChapterId.of('python'),
          slice: undefined,
        },
        {
          chapter: ChapterId.of('django'),
          slice: undefined,
        },
      ],
      [],
    ]);
  });

  it('should leave out of the book record a requirement it cannot read', () => {
    // Act
    const read = readBookOf('std', {
      ...baseFiles,
      'book.yaml': {
        yaml: mapOf({
          id: 'std',
          requires: [
            'Not a book!',
          ],
        }),
      },
    });

    // Assert
    expect(read.book).toStrictEqual({
      id: bookIdOf('std'),
      requires: [],
    });
  });

  it('should read no chapter of a record of no map', () => {
    // Act
    const read = readBookOf('std', {
      ...baseFiles,
      'core/chapter.yaml': {
        yaml: [],
      },
    });

    // Assert
    expect(read.chapters).toStrictEqual([]);
  });

  it('should read a book in no context of other books', () => {
    // Act
    const { context } = wholeBook;

    // Assert
    expect(context).toStrictEqual({
      books: [],
      chapters: new Set(),
      rules: [],
      settings: [],
    });
  });

  it('should read no book record, finding it missing, when the book has none', () => {
    // Act
    const read = readBookOf('std', {
      'core/chapter.yaml': {
        yaml: mapOf({
          requires: [],
          sets: mapOf({}),
        }),
      },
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
      files: {
        ...baseFiles,
        'book.yaml': {
          unreadable: YamlRefusal.Unparsable,
        },
      },
      findings: [
        {
          code: FindingCode.Unreadable,
          detail: [
            YamlRefusal.Unparsable,
          ],
          family: LawFamily.Records,
          subject: 'book.yaml',
        },
      ],
      condition: 'it holds an unreadable book record',
    },
    {
      files: {
        ...baseFiles,
        'book.yaml': {
          yaml: [
            'std',
          ],
        },
      },
      findings: [
        {
          code: FindingCode.NotRecord,
          detail: [
            YamlKind.List,
          ],
          family: LawFamily.Records,
          subject: 'book.yaml',
        },
      ],
      condition: 'it holds a book record of no map',
    },
    {
      files: {
        ...baseFiles,
        'book.yaml': {
          yaml: mapOf({
            requires: [],
          }),
        },
      },
      findings: [
        {
          code: FindingCode.MissingField,
          detail: [
            'id',
          ],
          family: LawFamily.Records,
          subject: 'book.yaml',
        },
      ],
      condition: 'it holds a book record of no id',
    },
    {
      files: {
        ...baseFiles,
        'core/chapter.yaml': {
          yaml: mapOf({
            requires: [
              'react',
            ],
            sets: mapOf({}),
          }),
        },
      },
      findings: [
        {
          code: FindingCode.BadValue,
          detail: [
            FindingReason.CoreRequires,
            'requires',
          ],
          family: LawFamily.Records,
          subject: 'core',
        },
      ],
      condition: 'it holds a core that requires a chapter',
    },
    {
      files: {
        ...baseFiles,
        'core/chapter.yaml': {
          yaml: [],
        },
      },
      findings: [
        {
          code: FindingCode.NotRecord,
          detail: [
            YamlKind.List,
          ],
          family: LawFamily.Records,
          subject: 'core',
        },
      ],
      condition: 'it holds a chapter record of no map',
    },
    {
      files: {
        ...baseFiles,
        'core/vocabulary.yaml': {
          yaml: [],
        },
      },
      findings: [
        {
          code: FindingCode.NotRecord,
          detail: [
            YamlKind.List,
          ],
          family: LawFamily.Records,
          subject: 'core/vocabulary.yaml',
        },
      ],
      condition: 'it holds a vocabulary of no map',
    },
    {
      files: {
        ...baseFiles,
        'core/vocabulary.yaml': {
          unreadable: YamlRefusal.TooDeep,
        },
      },
      findings: [
        {
          code: FindingCode.Unreadable,
          detail: [
            YamlRefusal.TooDeep,
          ],
          family: LawFamily.Records,
          subject: 'core/vocabulary.yaml',
        },
      ],
      condition: 'it holds an unreadable vocabulary',
    },
    {
      files: {
        ...baseFiles,
        ...sliceFiles,
        'core/_code/rules/keep-it.md': {
          rule: {
            body: RULE_BODY,
            front: [],
          },
        },
      },
      findings: [
        {
          code: FindingCode.NotRecord,
          detail: [
            YamlKind.List,
          ],
          family: LawFamily.Records,
          subject: 'keep-it',
        },
      ],
      condition: 'it holds a rule whose front matter is no map',
    },
    {
      files: {
        ...baseFiles,
        ...sliceFiles,
        'core/_code/rules/keep-it.md': {
          rule: {
            body: 'Keep it.\n',
            front: ruleFront,
          },
        },
      },
      findings: [
        {
          code: FindingCode.MissingSection,
          detail: [
            RuleSection.Why,
          ],
          family: LawFamily.Records,
          subject: 'keep-it',
        },
        {
          code: FindingCode.MissingSection,
          detail: [
            RuleSection.Examples,
          ],
          family: LawFamily.Records,
          subject: 'keep-it',
        },
      ],
      condition: 'it holds a rule of no Why and no Examples',
    },
    {
      files: {
        ...baseFiles,
        'core/chapter.yaml': {
          yaml: mapOf({
            requires: [],
          }),
        },
      },
      findings: [
        {
          code: FindingCode.MissingField,
          detail: [
            'sets',
          ],
          family: LawFamily.Records,
          subject: 'core',
        },
      ],
      condition: 'it holds a chapter record of no sets',
    },
    {
      files: {
        ...baseFiles,
        'languages/@python/chapter.yaml': {
          yaml: mapOf({
            requires: [
              'core',
            ],
            sets: mapOf({}),
          }),
        },
        'languages/@python/markers.yaml': {
          yaml: [],
        },
        'languages/@python/vocabulary.yaml': {
          yaml: emptyVocabulary,
        },
      },
      findings: [],
      condition: 'it holds a chapter past core that requires another',
    },
    {
      files: {
        ...baseFiles,
        'core/chapter.yaml': {
          yaml: mapOf({
            requires: [],
            sets: mapOf({
              width: mapOf({
                in: [
                  1,
                ],
                value: 1,
              }),
            }),
          }),
        },
      },
      findings: [
        {
          code: FindingCode.WrongType,
          detail: [
            FindingReason.ConceptsExpected,
            'sets.width.in',
          ],
          family: LawFamily.Records,
          subject: 'core',
        },
      ],
      condition: 'it holds a setting whose concepts hold a number',
    },
    {
      files: {
        ...baseFiles,
        'core/vocabulary.yaml': {
          yaml: mapOf({
            concepts: 'code',
            'fact-types': [],
            parameters: [],
          }),
        },
      },
      findings: [
        {
          code: FindingCode.WrongType,
          detail: [
            FindingReason.ListExpected,
            'concepts',
          ],
          family: LawFamily.Records,
          subject: 'core/vocabulary.yaml',
        },
        {
          code: FindingCode.NotList,
          detail: [
            YamlKind.Text,
          ],
          family: LawFamily.Records,
          subject: 'core/vocabulary.yaml:concepts',
        },
      ],
      condition: 'it holds a vocabulary whose concepts are no list',
    },
    {
      files: {
        ...baseFiles,
        'core/vocabulary.yaml': {
          yaml: mapOf({
            concepts: [
              conceptOf({
                id: 'code',
              }),
              conceptOf({
                id: 'code',
              }),
            ],
            'fact-types': [],
            parameters: [],
          }),
        },
      },
      findings: [
        {
          code: FindingCode.DuplicateId,
          detail: [
            'core/vocabulary.yaml:concepts#2',
          ],
          family: LawFamily.Records,
          subject: 'code',
        },
      ],
      condition: 'it holds two concepts of one id',
    },
    {
      files: {
        ...baseFiles,
        'core/markers.yaml': {
          unreadable: YamlRefusal.Unparsable,
        },
      },
      findings: [
        {
          code: FindingCode.Unreadable,
          detail: [
            YamlRefusal.Unparsable,
          ],
          family: LawFamily.Records,
          subject: 'core/markers.yaml',
        },
      ],
      condition: 'it holds unreadable markers',
    },
    {
      files: {
        ...baseFiles,
        'core/markers.yaml': {
          yaml: [
            'code',
          ],
        },
      },
      findings: [
        {
          code: FindingCode.NotRecord,
          detail: [
            YamlKind.Text,
          ],
          family: LawFamily.Records,
          subject: 'core/markers.yaml#1',
        },
      ],
      condition: 'it holds a marker of no map',
    },
  ])('should find what a book breaks when $condition', ({ files, findings }) => {
    // Act
    const read = readBookOf('std', files);

    // Assert
    expect(read.findings).toStrictEqual(findings);
  });

  it('should keep only the settings written as a value and a list of concepts', () => {
    // Act
    const read = readBookOf('std', {
      ...baseFiles,
      'core/chapter.yaml': {
        yaml: mapOf({
          requires: [],
          sets: mapOf({
            bare: 'x',
            more: mapOf({
              in: [],
              more: 1,
              value: 1,
            }),
            noIn: mapOf({
              value: 1,
            }),
            noValue: mapOf({
              in: [],
            }),
            wrongIn: mapOf({
              in: 'code',
              value: 1,
            }),
          }),
        }),
      },
    });

    // Assert
    expect([
      read.chapters,
      read.findings,
    ]).toStrictEqual([
      [
        {
          id: ChapterId.of('core'),
          layer: Layer.Core,
          parent: undefined,
          requires: [],
          sets: new Map([
            [
              'more',
              {
                holdsIn: [],
                value: 1,
              },
            ],
          ]),
        },
      ],
      [
        {
          code: FindingCode.WrongType,
          detail: [
            FindingReason.SetItemExpected,
            'sets.bare',
          ],
          family: LawFamily.Records,
          subject: 'core',
        },
        {
          code: FindingCode.ExtraField,
          detail: [
            'sets.more.more',
          ],
          family: LawFamily.Records,
          subject: 'core',
        },
        {
          code: FindingCode.MissingField,
          detail: [
            'sets.noIn.in',
          ],
          family: LawFamily.Records,
          subject: 'core',
        },
        {
          code: FindingCode.MissingField,
          detail: [
            'sets.noValue.value',
          ],
          family: LawFamily.Records,
          subject: 'core',
        },
        {
          code: FindingCode.WrongType,
          detail: [
            FindingReason.ConceptsExpected,
            'sets.wrongIn.in',
          ],
          family: LawFamily.Records,
          subject: 'core',
        },
      ],
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly findings: readonly Finding[];
    readonly front: YamlRead | undefined;
  }>([
    {
      condition: 'no front matter is read',
      findings: [],
      front: undefined,
    },
    {
      condition: 'its front matter cannot be read',
      findings: [
        {
          code: FindingCode.Unreadable,
          detail: [
            YamlRefusal.KeyNotScalar,
          ],
          family: LawFamily.Records,
          subject: 'keep-it',
        },
      ],
      front: {
        cause: YamlRefusal.KeyNotScalar,
        isRead: false,
      },
    },
  ])('should read no rule of a front matter when $condition', ({ findings, front }) => {
    // Act
    const read = readFront(front);

    // Assert
    expect([
      read.rules,
      read.findings,
    ]).toStrictEqual([
      [],
      findings,
    ]);
  });
});
