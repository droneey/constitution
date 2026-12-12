import { describe, expect, it } from 'bun:test';

import type { ChapterRecord } from '../../../chapter/value-objects';
import { Layer } from '../../../chapter/value-objects';
import type { ConceptRecord } from '../../../concept/value-objects';
import type { BookLiterals } from '../../../contents/value-objects';
import type { YamlValue } from '../../../document/value-objects';
import { MarkerForm, writeVariable } from '../../../document/value-objects';
import type { Finding } from '../../../finding/value-objects';
import {
  createFinding,
  FindingCode,
  FindingReason,
  LawFamily,
} from '../../../finding/value-objects';
import type { MarkerPattern, MarkerRecord } from '../../../marker/value-objects';
import type { ParameterRecord } from '../../../parameter/value-objects';
import { ParameterType, Tighten } from '../../../parameter/value-objects';
import type { RuleRecord } from '../../../rule/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import {
  buildBookWords,
  buildConceptRecord,
  buildRule,
} from '../../../vocabulary/value-objects/__tests__/vocabulary.fixtures';
import {
  listBareParameterFindings,
  listDefaultFindings,
  listLayoutFindings,
  listLiteralInStatementFindings,
  listRuleIdFindings,
  listSpanFindings,
} from '../literal-laws.service';

const factoryWord = writeVariable('parameter.factory-word');

interface ParameterOf {
  readonly chapter: string;
  readonly fallback: YamlValue;
  readonly id: string;
  readonly type: ParameterType;
}

const buildParameter = (of: ParameterOf): ParameterRecord => ({
  fallback: of.fallback,
  id: of.id,
  place: {
    chapter: ChapterId.create(of.chapter),
    slice: undefined,
  },
  tighten: Tighten.Unordered,
  type: of.type,
});

interface MarkerOf {
  readonly chapter: string;
  readonly concept: string;
  readonly id: string;
  readonly negatives: readonly string[];
  readonly pattern: MarkerPattern | undefined;
  readonly positives: readonly string[];
}

const buildMarker = (of: MarkerOf): MarkerRecord => ({
  concept: of.concept,
  fixtureCounts: {
    negatives: of.negatives.length,
    positives: of.positives.length,
  },
  host: undefined,
  id: of.id,
  negatives: of.negatives,
  pattern: of.pattern,
  place: {
    chapter: ChapterId.create(of.chapter),
    slice: undefined,
  },
  positives: of.positives,
  with: [],
});

interface GlobMarkerOf {
  readonly chapter: string;
  readonly concept: string;
  readonly globs: readonly string[];
  readonly id: string;
}

const buildGlobMarker = (of: GlobMarkerOf): MarkerRecord =>
  buildMarker({
    chapter: of.chapter,
    concept: of.concept,
    id: of.id,
    negatives: [],
    pattern: {
      form: MarkerForm.Glob,
      globs: of.globs,
    },
    positives: [],
  });

const typescript: ChapterRecord = {
  id: ChapterId.create('typescript'),
  layer: Layer.Languages,
  parent: undefined,
  requires: [
    ChapterId.create('javascript'),
  ],
  sets: new Map([
    [
      'factory-word',
      {
        holdsIn: [],
        value: 'make',
      },
    ],
    [
      'max-lines',
      {
        holdsIn: [],
        value: 300,
      },
    ],
    [
      'style',
      {
        holdsIn: [],
        value: ' ',
      },
    ],
  ]),
};

const words = buildBookWords([
  buildConceptRecord({
    id: 'artefact',
    preferred: 'artefact',
  }),
  buildConceptRecord({
    id: 'code',
    kindOf: 'artefact',
    preferred: 'code',
  }),
  buildConceptRecord({
    definition: 'A **function** is named `create` or `spec`.',
    id: 'function',
    kindOf: 'code',
    preferred: 'function',
  }),
  buildConceptRecord({
    id: 'test',
    preferred: 'test',
  }),
]);

const textParameters = [
  buildParameter({
    chapter: 'core',
    fallback: 'create',
    id: 'factory-word',
    type: ParameterType.Text,
  }),
  buildParameter({
    chapter: 'core',
    fallback: 'docs',
    id: 'folder-name',
    type: ParameterType.Text,
  }),
  buildParameter({
    chapter: 'core',
    fallback: 400,
    id: 'max-lines',
    type: ParameterType.Number,
  }),
  buildParameter({
    chapter: 'core',
    fallback: 'out',
    id: 'out-name',
    type: ParameterType.Text,
  }),
  buildParameter({
    chapter: 'python',
    fallback: 'create',
    id: 'py-word',
    type: ParameterType.Text,
  }),
  buildParameter({
    chapter: 'core',
    fallback: 'spec',
    id: 'test-word',
    type: ParameterType.Text,
  }),
];

const spanLiterals: BookLiterals = {
  chapters: new Map([
    [
      'typescript',
      typescript,
    ],
  ]),
  markers: [
    buildGlobMarker({
      chapter: 'python',
      concept: 'artefact',
      globs: [
        'docs/README.md',
      ],
      id: 'python-readme',
    }),
    buildGlobMarker({
      chapter: 'react',
      concept: 'artefact',
      globs: [
        'docs/**/README.md',
        '!docs/old/**',
      ],
      id: 'react-readme',
    }),
    buildGlobMarker({
      chapter: 'core',
      concept: 'artefact',
      globs: [
        'LICENSE.md',
      ],
      id: 'licence',
    }),
    buildGlobMarker({
      chapter: 'core',
      concept: 'artefact',
      globs: [
        'src/**/*.ts',
      ],
      id: 'sources',
    }),
    buildGlobMarker({
      chapter: 'core',
      concept: 'artefact',
      globs: [
        `${writeVariable('parameter.folder-name')}/**`,
      ],
      id: 'folder',
    }),
    buildGlobMarker({
      chapter: 'core',
      concept: 'artefact',
      globs: [
        '**',
      ],
      id: 'everything',
    }),
    buildMarker({
      chapter: 'core',
      concept: 'artefact',
      id: 'todo',
      negatives: [],
      pattern: {
        form: MarkerForm.Regex,
        regex: 'TODO',
      },
      positives: [],
    }),
  ],
  parameters: new Map(
    textParameters.map((parameter) => [
      parameter.id,
      parameter,
    ]),
  ),
  rules: [
    buildRule({
      about: {
        concept: 'function',
        role: undefined,
      },
      id: 'name-it',
      statement:
        'Name it `create`, put it in `docs`, keep `docs/README.md`, `LICENSE.md` and `out/`, never `text/plain`, `src/*.ts` or `/`.',
    }),
    buildRule({
      about: {
        concept: 'test',
        role: undefined,
      },
      id: 'test-it',
      statement: `Test with ${writeVariable('parameter.test-word')} beside \`./docs/README.md\`.`,
    }),
    buildRule({
      id: 'own-it',
      statement: `Use ${factoryWord} or \`create\` in \`${factoryWord}.ts\`.`,
    }),
  ],
};

describe('listRuleIdFindings', () => {
  it("should find each rule's id that a statement writes, the longest first", () => {
    // Act
    const found = listRuleIdFindings({
      chapters: new Map(),
      markers: [],
      parameters: new Map(),
      rules: [
        buildRule({
          id: 'name-it',
          statement: 'Name it as keep-it and keep-it-short do, as name-it and keep-it say.',
        }),
        buildRule({
          id: 'keep-it',
          statement: 'Keep it.',
        }),
        buildRule({
          id: 'keep-it-short',
          statement: 'Keep it short.',
        }),
      ],
    });

    // Assert
    expect(found).toStrictEqual([
      {
        code: FindingCode.RuleIdInStatement,
        detail: [
          'keep-it-short',
        ],
        family: LawFamily.Lints,
        subject: 'name-it',
      },
      {
        code: FindingCode.RuleIdInStatement,
        detail: [
          'keep-it',
        ],
        family: LawFamily.Lints,
        subject: 'name-it',
      },
      {
        code: FindingCode.RuleIdInStatement,
        detail: [
          'name-it',
        ],
        family: LawFamily.Lints,
        subject: 'name-it',
      },
    ]);
  });
});

describe('listBareParameterFindings', () => {
  it('should find each parameter a statement reads outside a code span, once, in the order of its ids', () => {
    // Act
    const found = listBareParameterFindings([
      buildRule({
        id: 'keep-it',
        statement: `By ${writeVariable('parameter.style')}, at most ${writeVariable('parameter.max-lines')} lines in \`${writeVariable('parameter.folder')}/\`, and ${writeVariable('parameter.max-lines')}.`,
      }),
      buildRule({
        id: 'name-it',
        statement: `Name it in \`${factoryWord}.ts\`.`,
      }),
    ]);

    // Assert
    expect(found).toStrictEqual([
      createFinding(LawFamily.Lints, FindingCode.ParameterOutsideCode, {
        detail: [
          'max-lines',
        ],
        subject: 'keep-it',
      }),
      createFinding(LawFamily.Lints, FindingCode.ParameterOutsideCode, {
        detail: [
          'style',
        ],
        subject: 'keep-it',
      }),
    ]);
  });
});

describe('listLiteralInStatementFindings', () => {
  it('should find each value of a parameter a statement reads that it also writes as a code span or a whole number', () => {
    // Act
    const found = listLiteralInStatementFindings({
      chapters: new Map([
        [
          'typescript',
          typescript,
        ],
      ]),
      markers: [],
      parameters: new Map([
        [
          'max-lines',
          buildParameter({
            chapter: 'core',
            fallback: 400,
            id: 'max-lines',
            type: ParameterType.Number,
          }),
        ],
        [
          'style',
          buildParameter({
            chapter: 'core',
            fallback: [
              'create',
              'make',
              true,
            ],
            id: 'style',
            type: ParameterType.List,
          }),
        ],
      ]),
      rules: [
        buildRule({
          id: 'keep-it-short',
          statement: `At most ${writeVariable('parameter.max-lines')} lines, never 400, 4000 or 1.300, in the ${writeVariable('parameter.style')} of \`create\`.`,
        }),
      ],
    });

    // Assert
    expect(found).toStrictEqual([
      createFinding(LawFamily.Lints, FindingCode.LiteralInStatement, {
        detail: [
          'max-lines',
          '400',
        ],
        subject: 'keep-it-short',
      }),
      createFinding(LawFamily.Lints, FindingCode.LiteralInStatement, {
        detail: [
          'style',
          'create',
        ],
        subject: 'keep-it-short',
      }),
    ]);
  });
});

const maxLines = writeVariable('parameter.max-lines');

const style = writeVariable('parameter.style');

const buildLiteral = (parameter: string, literal: string): Finding =>
  createFinding(LawFamily.Lints, FindingCode.LiteralInStatement, {
    detail: [
      parameter,
      literal,
    ],
    subject: 'keep-it',
  });

describe('listLiteralInStatementFindings, for one statement', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly statement: string;
  }>([
    {
      condition: "it writes the value a chapter sets, not the parameter's default",
      found: [
        buildLiteral('max-lines', '300'),
      ],
      statement: `At most ${maxLines} lines, as 300 do.`,
    },
    {
      condition: 'it reads its parameters out of the order of their ids',
      found: [
        buildLiteral('max-lines', '400'),
        buildLiteral('style', 'create'),
      ],
      statement: `In the ${style} of \`create\`, at most ${maxLines} lines, never 400.`,
    },
    {
      condition: 'it writes as a code span a value that is no number or text',
      found: [],
      statement: `In the ${style} of \`true\`.`,
    },
  ])(
    'should find each value of a parameter it reads that it writes when $condition',
    ({ found, statement }) => {
      // Act
      const findings = listLiteralInStatementFindings({
        chapters: new Map([
          [
            'typescript',
            typescript,
          ],
        ]),
        markers: [],
        parameters: new Map([
          [
            'max-lines',
            buildParameter({
              chapter: 'core',
              fallback: 400,
              id: 'max-lines',
              type: ParameterType.Number,
            }),
          ],
          [
            'style',
            buildParameter({
              chapter: 'core',
              fallback: [
                'create',
                true,
              ],
              id: 'style',
              type: ParameterType.List,
            }),
          ],
        ]),
        rules: [
          buildRule({
            id: 'keep-it',
            statement,
          }),
        ],
      });

      // Assert
      expect(findings).toStrictEqual(found);
    },
  );
});

describe('listSpanFindings', () => {
  it("should find the code spans that write a text parameter's value or a path another chapter's marker owns, and note those that write a name", () => {
    // Act
    const found = listSpanFindings(words, spanLiterals);

    // Assert
    expect(found).toStrictEqual({
      findings: [
        createFinding(LawFamily.Lints, FindingCode.LiteralHouseForm, {
          detail: [
            'factory-word',
            'create',
          ],
          subject: 'name-it',
        }),
        createFinding(LawFamily.Lints, FindingCode.LiteralHouseForm, {
          detail: [
            'out-name',
            'out',
          ],
          subject: 'name-it',
        }),
        createFinding(LawFamily.Lints, FindingCode.LiteralNotOwned, {
          detail: [
            'docs/README.md',
            'python,react',
          ],
          subject: 'name-it',
        }),
        createFinding(LawFamily.Lints, FindingCode.LiteralNotOwned, {
          detail: [
            './docs/README.md',
            'python,react',
          ],
          subject: 'test-it',
        }),
      ],
      notes: [
        createFinding(LawFamily.Lints, FindingCode.LiteralIsName, {
          detail: [
            'folder-name',
            'docs',
          ],
          subject: 'name-it',
        }),
      ],
    });
  });
});

const buildNotOwned = (span: string, chapters: string): Finding =>
  createFinding(LawFamily.Lints, FindingCode.LiteralNotOwned, {
    detail: [
      span,
      chapters,
    ],
    subject: 'keep-it',
  });

describe('listSpanFindings, for the paths a statement writes', () => {
  it.each<{
    readonly condition: string;
    readonly findings: readonly Finding[];
    readonly globs: readonly string[];
    readonly statement: string;
  }>([
    {
      condition: "it writes a file another chapter's marker owns",
      findings: [
        buildNotOwned('docs/a.md', 'react'),
      ],
      globs: [
        'docs/a.md',
      ],
      statement: 'Keep `docs/a.md`.',
    },
    {
      condition: 'it writes the file from the root',
      findings: [
        buildNotOwned('/docs/a.md', 'react'),
      ],
      globs: [
        'docs/a.md',
      ],
      statement: 'Keep `/docs/a.md`.',
    },
    {
      condition: 'it writes the file from the root by two slashes',
      findings: [
        buildNotOwned('//docs/a.md', 'react'),
      ],
      globs: [
        'docs/a.md',
      ],
      statement: 'Keep `//docs/a.md`.',
    },
    {
      condition: 'it writes a file in a folder whose name opens with a dot',
      findings: [
        buildNotOwned('.github/a.md', 'react'),
      ],
      globs: [
        '.github/a.md',
      ],
      statement: 'Keep `.github/a.md`.',
    },
    {
      condition: 'it writes a file under a folder of any depth',
      findings: [
        buildNotOwned('**/**/a.md', 'react'),
      ],
      globs: [
        '**/a.md',
      ],
      statement: 'Keep `**/**/a.md`.',
    },
    {
      condition: "a folder of its path ends in a media type's name",
      findings: [
        buildNotOwned('context/a.md', 'react'),
      ],
      globs: [
        'context/a.md',
      ],
      statement: 'Keep `context/a.md`.',
    },
    {
      condition: 'its path goes on below a media type',
      findings: [
        buildNotOwned('text/x/a.md', 'react'),
      ],
      globs: [
        'text/x/a.md',
      ],
      statement: 'Keep `text/x/a.md`.',
    },
    {
      condition: "it writes two files of two chapters' markers, the later first",
      findings: [
        buildNotOwned('docs/a.md', 'react'),
        buildNotOwned('docs/b.md', 'python,react'),
      ],
      globs: [
        'docs/a.md',
        'docs/b.md',
      ],
      statement: 'Keep `docs/b.md` and `docs/a.md`.',
    },
    {
      condition: 'a chapter it sees has a marker that owns the file too',
      findings: [],
      globs: [
        'LICENSE.md',
      ],
      statement: 'Keep `LICENSE.md`.',
    },
    {
      condition: 'it writes a name with no dot or slash',
      findings: [],
      globs: [
        'Makefile',
      ],
      statement: 'Keep `Makefile`.',
    },
    {
      condition: 'it writes a name with a space',
      findings: [],
      globs: [
        'docs/a b.md',
      ],
      statement: 'Keep `docs/a b.md`.',
    },
    {
      condition: 'it writes a media type',
      findings: [],
      globs: [
        'text/plain',
      ],
      statement: 'Send `text/plain`.',
    },
    {
      condition: 'it writes a media type with its parameters',
      findings: [],
      globs: [
        'text/plain;charset=utf-8',
      ],
      statement: 'Send `text/plain;charset=utf-8`.',
    },
    {
      condition: 'its path holds a wildcard',
      findings: [],
      globs: [
        'src/*/a.md',
      ],
      statement: 'Keep `src/*/a.md`.',
    },
    {
      condition: 'it writes the root alone',
      findings: [],
      globs: [
        '',
      ],
      statement: 'Keep `/`.',
    },
    {
      condition: 'its path reads a parameter',
      findings: [],
      globs: [
        'README.md',
      ],
      statement: `Keep \`${factoryWord}/README.md\`.`,
    },
    {
      condition: 'the marker that owns the file holds a mark in another glob',
      findings: [],
      globs: [
        'docs/a.md',
        `${factoryWord}/a.md`,
      ],
      statement: 'Keep `docs/a.md`.',
    },
    {
      condition: 'the marker that owns the file holds a wildcard name in another glob',
      findings: [],
      globs: [
        'docs/a.md',
        'src/*.ts',
      ],
      statement: 'Keep `docs/a.md`.',
    },
  ])(
    "should find a code span that writes a path only another chapter's marker owns when $condition",
    ({ findings, globs, statement }) => {
      // Act
      const found = listSpanFindings(words, {
        chapters: new Map(),
        markers: [
          buildGlobMarker({
            chapter: 'react',
            concept: 'artefact',
            globs,
            id: 'react-file',
          }),
          buildGlobMarker({
            chapter: 'python',
            concept: 'artefact',
            globs: [
              'docs/b.md',
            ],
            id: 'python-file',
          }),
          buildGlobMarker({
            chapter: 'core',
            concept: 'artefact',
            globs: [
              'LICENSE.md',
            ],
            id: 'licence',
          }),
          buildMarker({
            chapter: 'react',
            concept: 'artefact',
            id: 'patternless',
            negatives: [],
            pattern: undefined,
            positives: [],
          }),
        ],
        parameters: new Map(),
        rules: [
          buildRule({
            id: 'keep-it',
            statement,
          }),
        ],
      });

      // Assert
      expect(found).toStrictEqual({
        findings,
        notes: [],
      });
    },
  );
});

const buildText = (id: string, fallback: YamlValue): ParameterRecord =>
  buildParameter({
    chapter: 'core',
    fallback,
    id,
    type: ParameterType.Text,
  });

const buildHouseForm = (parameter: string, word: string): Finding =>
  createFinding(LawFamily.Lints, FindingCode.LiteralHouseForm, {
    detail: [
      parameter,
      word,
    ],
    subject: 'write-it',
  });

const testWord = writeVariable('parameter.test-word');

const buildReader = (id: string, concept: string): RuleRecord =>
  buildRule({
    about: {
      concept,
      role: undefined,
    },
    id,
    statement: `Read ${testWord}.`,
  });

const buildWriter = (concept: string | undefined, statement: string): RuleRecord =>
  buildRule({
    about: {
      concept,
      role: undefined,
    },
    id: 'write-it',
    statement,
  });

describe('listSpanFindings, for the values a statement writes', () => {
  it.each<{
    readonly condition: string;
    readonly findings: readonly Finding[];
    readonly parameters: readonly ParameterRecord[];
    readonly rules: readonly RuleRecord[];
  }>([
    {
      condition: 'the parameters are not in the order of their ids',
      findings: [
        buildHouseForm('factory-word', 'create'),
        buildHouseForm('out-name', 'out'),
      ],
      parameters: [
        buildText('out-name', 'out'),
        buildText('factory-word', 'create'),
      ],
      rules: [
        buildWriter(undefined, 'Put `out/` in `create`.'),
      ],
    },
    {
      condition: "it writes the value its chapter sets, not the parameter's default",
      findings: [
        buildHouseForm('factory-word', 'make'),
      ],
      parameters: [
        buildText('factory-word', 'create'),
      ],
      rules: [
        buildWriter(undefined, 'Name it `make`.'),
      ],
    },
    {
      condition: 'it writes as a folder a value that ends in slashes',
      findings: [
        buildHouseForm('out-name', 'out//'),
      ],
      parameters: [
        buildText('out-name', 'out//'),
      ],
      rules: [
        buildWriter(undefined, 'Put it in `out/`.'),
      ],
    },
    {
      condition: 'it writes as a folder a value of two folders',
      findings: [
        buildHouseForm('out-name', 'docs/out'),
      ],
      parameters: [
        buildText('out-name', 'docs/out'),
      ],
      rules: [
        buildWriter(undefined, 'Put it in `docs/out/`.'),
      ],
    },
    {
      condition: 'it writes the value of a list parameter',
      findings: [],
      parameters: [
        buildParameter({
          chapter: 'core',
          fallback: 'create',
          id: 'factory-word',
          type: ParameterType.List,
        }),
      ],
      rules: [
        buildWriter(undefined, 'Name it `create`.'),
      ],
    },
    {
      condition: 'a text parameter holds a list',
      findings: [],
      parameters: [
        buildText('out-name', [
          'create',
        ]),
      ],
      rules: [
        buildWriter(undefined, 'Name it `create`.'),
      ],
    },
    {
      condition: 'its concept is no kin of the concept of the rules that read the parameter',
      findings: [],
      parameters: [
        buildText('test-word', 'spec'),
      ],
      rules: [
        buildReader('read-it', 'test'),
        buildWriter('function', 'Name it `spec`.'),
      ],
    },
    {
      condition: 'its concept is kin of one concept of the rules that read the parameter',
      findings: [
        buildHouseForm('test-word', 'spec'),
      ],
      parameters: [
        buildText('test-word', 'spec'),
      ],
      rules: [
        buildReader('read-it', 'test'),
        buildReader('read-it-too', 'code'),
        buildWriter('function', 'Name it `spec`.'),
      ],
    },
    {
      condition: 'it names no concept and the rules that read the parameter name one',
      findings: [
        buildHouseForm('test-word', 'spec'),
      ],
      parameters: [
        buildText('test-word', 'spec'),
      ],
      rules: [
        buildReader('read-it', 'test'),
        buildWriter(undefined, 'Name it `spec`.'),
      ],
    },
  ])(
    "should find a code span that writes a text parameter's value when $condition",
    ({ findings, parameters, rules }) => {
      // Act
      const found = listSpanFindings(words, {
        chapters: new Map([
          [
            'typescript',
            typescript,
          ],
        ]),
        markers: [],
        parameters: new Map(
          parameters.map((parameter) => [
            parameter.id,
            parameter,
          ]),
        ),
        rules,
      });

      // Assert
      expect(found).toStrictEqual({
        findings,
        notes: [],
      });
    },
  );
});

describe('listDefaultFindings', () => {
  it("should find each default of a parameter on the concept's kin that its definition writes as a code span", () => {
    // Act
    const found = listDefaultFindings(words, spanLiterals, [
      ...words.concepts.values(),
    ]);

    // Assert
    expect(found).toStrictEqual([
      createFinding(LawFamily.Defaults, FindingCode.DefinitionHoldsDefault, {
        detail: [
          'create',
        ],
        subject: 'function',
      }),
    ]);
  });
});

const buildDefault = (word: string): Finding =>
  createFinding(LawFamily.Defaults, FindingCode.DefinitionHoldsDefault, {
    detail: [
      word,
    ],
    subject: 'function',
  });

const buildFunction = (chapter: string, definition: string): ConceptRecord =>
  buildConceptRecord({
    chapter,
    definition,
    id: 'function',
    kindOf: 'code',
    preferred: 'function',
  });

describe('listDefaultFindings, for one concept', () => {
  it.each<{
    readonly concept: ConceptRecord;
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly parameters: readonly ParameterRecord[];
    readonly rules: readonly RuleRecord[];
  }>([
    {
      concept: buildFunction('typescript', 'A **function** is named `make`.'),
      condition: "it writes the value its chapter sets, not the parameter's default",
      found: [
        buildDefault('make'),
      ],
      parameters: [
        buildText('factory-word', 'create'),
      ],
      rules: [],
    },
    {
      concept: buildFunction('core', 'A **function** is named `create`.'),
      condition: 'it writes the value of a list parameter',
      found: [],
      parameters: [
        buildParameter({
          chapter: 'core',
          fallback: 'create',
          id: 'factory-word',
          type: ParameterType.List,
        }),
      ],
      rules: [],
    },
    {
      concept: buildFunction('core', 'A **function** is named `create`.'),
      condition: 'a text parameter holds a list',
      found: [],
      parameters: [
        buildText('factory-word', [
          'create',
        ]),
      ],
      rules: [],
    },
    {
      concept: buildFunction('core', 'A **function** is named `spec`.'),
      condition: 'it is no kin of the concept of the rules that read the parameter',
      found: [],
      parameters: [
        buildText('test-word', 'spec'),
      ],
      rules: [
        buildReader('read-it', 'test'),
      ],
    },
    {
      concept: buildFunction('core', 'A **function** is named `spec`.'),
      condition: 'it is kin of one concept of the rules that read the parameter',
      found: [
        buildDefault('spec'),
      ],
      parameters: [
        buildText('test-word', 'spec'),
      ],
      rules: [
        buildReader('read-it', 'test'),
        buildReader('read-it-too', 'code'),
      ],
    },
  ])(
    'should find each default its definition writes as a code span when $condition',
    ({ concept, found, parameters, rules }) => {
      // Act
      const findings = listDefaultFindings(
        words,
        {
          chapters: new Map([
            [
              'typescript',
              typescript,
            ],
          ]),
          markers: [],
          parameters: new Map(
            parameters.map((parameter) => [
              parameter.id,
              parameter,
            ]),
          ),
          rules,
        },
        [
          concept,
        ],
      );

      // Assert
      expect(findings).toStrictEqual(found);
    },
  );
});

const longFixture = `.droneey/constitution/presets.gen/${'deep/'.repeat(20)}x.md`;

describe('listLayoutFindings', () => {
  it("should find each fixture and pattern of a marker that restates the presets' layout", () => {
    // Act
    const found = listLayoutFindings([
      buildMarker({
        chapter: 'core',
        concept: 'artefact',
        id: 'presets',
        negatives: [
          'src/a.ts',
        ],
        pattern: {
          form: MarkerForm.Glob,
          globs: [
            '.droneey/**',
          ],
        },
        positives: [
          longFixture,
        ],
      }),
      buildMarker({
        chapter: 'core',
        concept: 'artefact',
        id: 'generated',
        negatives: [
          'home/constitution/presets.gen/a.md',
        ],
        pattern: undefined,
        positives: [
          'a.md',
        ],
      }),
    ]);

    // Assert
    expect(found).toStrictEqual([
      createFinding(LawFamily.Lints, FindingCode.LayoutRestated, {
        detail: [
          'marker',
          longFixture.slice(0, 80),
          FindingReason.PosFixture,
        ],
        subject: 'presets',
      }),
      createFinding(LawFamily.Lints, FindingCode.LayoutRestated, {
        detail: [
          'marker',
          '.droneey',
          FindingReason.Pattern,
        ],
        subject: 'presets',
      }),
      createFinding(LawFamily.Lints, FindingCode.LayoutRestated, {
        detail: [
          'marker',
          'home/constitution/presets.gen/a.md',
          FindingReason.NegFixture,
        ],
        subject: 'generated',
      }),
    ]);
  });
});

describe('listLayoutFindings, for a later glob', () => {
  it("should find a pattern that restates the presets' layout in a glob after another", () => {
    // Act
    const found = listLayoutFindings([
      buildGlobMarker({
        chapter: 'core',
        concept: 'artefact',
        globs: [
          'src',
          '.droneey/**',
        ],
        id: 'presets',
      }),
    ]);

    // Assert
    expect(found).toStrictEqual([
      createFinding(LawFamily.Lints, FindingCode.LayoutRestated, {
        detail: [
          'marker',
          '.droneey',
          FindingReason.Pattern,
        ],
        subject: 'presets',
      }),
    ]);
  });
});
