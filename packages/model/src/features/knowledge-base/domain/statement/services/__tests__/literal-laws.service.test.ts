import { describe, expect, it } from 'bun:test';

import type { ChapterRecord } from '../../../chapter/value-objects';
import { Layer } from '../../../chapter/value-objects';
import type { BookLiterals } from '../../../contents/value-objects';
import type { YamlValue } from '../../../document/value-objects';
import { readYamlMap } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import { prepareFinding } from '../../../finding/value-objects/__tests__/finding.fixtures';
import { buildMarker } from '../../../marker/services';
import type { MarkerRecord } from '../../../marker/value-objects';
import type { ParameterRecord } from '../../../parameter/value-objects';
import { ParameterType, Tighten } from '../../../parameter/value-objects';
import type { RuleRecord } from '../../../rule/value-objects';
import { mapById } from '../../../shared/utils';
import { ChapterId } from '../../../shelf/value-objects';
import {
  buildRule,
  readBookWords,
  readConcept,
} from '../../../vocabulary/value-objects/__tests__/vocabulary.fixtures';
import {
  listBareParameterFindings,
  listDefaultFindings,
  listLayoutFindings,
  listLiteralInStatementFindings,
  listRuleIdFindings,
  listSpanFindings,
} from '../literal-laws.service';

const buildLiteral = prepareFinding(LawFamily.Lints, FindingCode.LiteralInStatement);

const buildHouseForm = prepareFinding(LawFamily.Lints, FindingCode.LiteralHouseForm);

const buildNotOwned = prepareFinding(LawFamily.Lints, FindingCode.LiteralNotOwned);

const buildDefault = prepareFinding(LawFamily.Defaults, FindingCode.DefinitionHoldsDefault);

const readMarker = (chapter: string, fields: string): MarkerRecord => {
  const read = readYamlMap(fields);

  return buildMarker({
    fields: read,
    id: String(read.get('id')),
    place: {
      chapter: ChapterId.create(chapter),
      slice: undefined,
    },
    where: 'markers.yaml',
  }).record;
};

const buildParameter = (
  id: string,
  fallback: YamlValue,
  { chapter = 'core', type = ParameterType.Text } = {},
): ParameterRecord => ({
  fallback,
  id,
  place: {
    chapter: ChapterId.create(chapter),
    slice: undefined,
  },
  tighten: Tighten.Unordered,
  type,
});

const buildStatement = (statement: string, concept?: string, id = 'keep-it'): RuleRecord =>
  buildRule({
    about: {
      concept,
      role: undefined,
    },
    id,
    statement,
  });

const typescript: ChapterRecord = {
  id: ChapterId.create('typescript'),
  layer: Layer.Languages,
  parent: undefined,
  requires: [],
  sets: new Map(
    Object.entries({
      'factory-word': {
        holdsIn: [],
        value: 'make',
      },
      'max-lines': {
        holdsIn: [],
        value: 300,
      },
      style: {
        holdsIn: [],
        value: ' ',
      },
    }),
  ),
};

interface LiteralsOf {
  readonly markers?: readonly MarkerRecord[];
  readonly parameters?: readonly ParameterRecord[];
  readonly rules?: readonly RuleRecord[];
}

const buildLiterals = ({
  markers = [],
  parameters = [],
  rules = [],
}: LiteralsOf): BookLiterals => ({
  chapters: mapById([
    typescript,
  ]),
  markers,
  parameters: mapById(parameters),
  rules,
});

const words = readBookWords('[{ id: code }, { id: function, kind-of: code }, { id: test }]');

const READS_TEST_WORD = `Read \${parameter.test-word}.`;

describe('listRuleIdFindings', () => {
  it("should find each rule's id that a statement writes, the longest first", () => {
    // Arrange
    const buildNamed = prepareFinding(LawFamily.Lints, FindingCode.RuleIdInStatement);

    // Act
    const found = listRuleIdFindings(
      buildLiterals({
        rules: [
          buildStatement(
            'Name it as keep-it and keep-it-short do, as name-it and keep-it say.',
            undefined,
            'name-it',
          ),
          buildStatement('Keep it.'),
          buildStatement('Keep it short.', undefined, 'keep-it-short'),
        ],
      }),
    );

    // Assert
    expect(found).toStrictEqual([
      buildNamed('name-it', 'keep-it-short'),
      buildNamed('name-it', 'keep-it'),
      buildNamed('name-it', 'name-it'),
    ]);
  });
});

describe('listBareParameterFindings', () => {
  it('should find each parameter a statement reads outside a code span, once, in the order of its ids', () => {
    // Arrange
    const buildBare = prepareFinding(LawFamily.Lints, FindingCode.ParameterOutsideCode);

    // Act
    const found = listBareParameterFindings([
      buildStatement(
        `By \${parameter.style}, at most \${parameter.max-lines} lines in \`\${parameter.folder}/\`, and \${parameter.max-lines}.`,
      ),
    ]);

    // Assert
    expect(found).toStrictEqual([
      buildBare('keep-it', 'max-lines'),
      buildBare('keep-it', 'style'),
    ]);
  });
});

describe('listLiteralInStatementFindings', () => {
  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly statement: string;
  }>([
    {
      condition: 'it writes a whole number, alone and inside others',
      found: [
        buildLiteral('keep-it', 'max-lines', '400'),
      ],
      statement: `At most \${parameter.max-lines} lines, never 400, 4000 or 1.300.`,
    },
    {
      condition: "it writes the value a chapter sets, not the parameter's default",
      found: [
        buildLiteral('keep-it', 'max-lines', '300'),
      ],
      statement: `At most \${parameter.max-lines} lines, as 300 do.`,
    },
    {
      condition: 'it reads its parameters out of the order of their ids',
      found: [
        buildLiteral('keep-it', 'max-lines', '400'),
        buildLiteral('keep-it', 'style', 'create'),
      ],
      statement: `In the \${parameter.style} of \`create\`, at most \${parameter.max-lines} lines, never 400.`,
    },
    {
      condition: 'it writes as a code span a value that is no number or text',
      found: [],
      statement: `In the \${parameter.style} of \`true\`.`,
    },
  ])(
    'should find each value of a parameter a statement reads that it writes when $condition',
    ({ found, statement }) => {
      // Act
      const findings = listLiteralInStatementFindings(
        buildLiterals({
          parameters: [
            buildParameter('max-lines', 400, {
              type: ParameterType.Number,
            }),
            buildParameter(
              'style',
              [
                'create',
                true,
              ],
              {
                type: ParameterType.List,
              },
            ),
          ],
          rules: [
            buildStatement(statement),
          ],
        }),
      );

      // Assert
      expect(findings).toStrictEqual(found);
    },
  );
});

describe('listSpanFindings', () => {
  it('should note a value it writes as a name and find the others, rule by rule, before the paths', () => {
    // Arrange
    const literals = buildLiterals({
      markers: [
        readMarker('core', `{ id: folder, concept: code, glob: ["\${parameter.folder-name}/**"] }`),
        readMarker('react', '{ id: readme, concept: code, glob: [docs/README.md] }'),
      ],
      parameters: [
        buildParameter('folder-name', 'docs'),
        buildParameter('out-name', 'out'),
      ],
      rules: [
        buildStatement('Put it in `docs` and `out/`, and keep `docs/README.md`.'),
        buildStatement('Put it in `out`.', undefined, 'put-it'),
      ],
    });

    // Act
    const found = listSpanFindings(words, literals);

    // Assert
    expect(found).toStrictEqual({
      findings: [
        buildHouseForm('keep-it', 'out-name', 'out'),
        buildHouseForm('put-it', 'out-name', 'out'),
        buildNotOwned('keep-it', 'docs/README.md', 'react'),
      ],
      notes: [
        prepareFinding(LawFamily.Lints, FindingCode.LiteralIsName)(
          'keep-it',
          'folder-name',
          'docs',
        ),
      ],
    });
  });

  it.each<{
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly globs: string;
    readonly statement: string;
  }>([
    {
      condition: "it writes a file another chapter's marker owns",
      found: [
        buildNotOwned('keep-it', 'docs/a.md', 'react'),
      ],
      globs: 'docs/a.md',
      statement: 'Keep `docs/a.md`.',
    },
    {
      condition: 'it writes the file from the root',
      found: [
        buildNotOwned('keep-it', '/docs/a.md', 'react'),
      ],
      globs: 'docs/a.md',
      statement: 'Keep `/docs/a.md`.',
    },
    {
      condition: 'it writes the file from the root by two slashes',
      found: [
        buildNotOwned('keep-it', '//docs/a.md', 'react'),
      ],
      globs: 'docs/a.md',
      statement: 'Keep `//docs/a.md`.',
    },
    {
      condition: 'it writes the file from its own folder',
      found: [
        buildNotOwned('keep-it', './docs/a.md', 'react'),
      ],
      globs: 'docs/a.md',
      statement: 'Keep `./docs/a.md`.',
    },
    {
      condition: 'it writes a file in a folder whose name opens with a dot',
      found: [
        buildNotOwned('keep-it', '.github/a.md', 'react'),
      ],
      globs: '.github/a.md',
      statement: 'Keep `.github/a.md`.',
    },
    {
      condition: 'it writes a file under a folder of any depth',
      found: [
        buildNotOwned('keep-it', '**/**/a.md', 'react'),
      ],
      globs: '"**/a.md"',
      statement: 'Keep `**/**/a.md`.',
    },
    {
      condition: "a folder of its path ends in a media type's name",
      found: [
        buildNotOwned('keep-it', 'context/a.md', 'react'),
      ],
      globs: 'context/a.md',
      statement: 'Keep `context/a.md`.',
    },
    {
      condition: 'its path goes on below a media type',
      found: [
        buildNotOwned('keep-it', 'text/x/a.md', 'react'),
      ],
      globs: 'text/x/a.md',
      statement: 'Keep `text/x/a.md`.',
    },
    {
      condition: "it writes two files of two chapters' markers, the later first",
      found: [
        buildNotOwned('keep-it', 'docs/a.md', 'react'),
        buildNotOwned('keep-it', 'docs/b.md', 'python,react'),
      ],
      globs: 'docs/a.md, docs/b.md',
      statement: 'Keep `docs/b.md` and `docs/a.md`.',
    },
    {
      condition: 'the marker that owns the file excludes others by a wildcard',
      found: [
        buildNotOwned('keep-it', 'docs/a.md', 'react'),
      ],
      globs: 'docs/**/a.md, "!docs/old/**"',
      statement: 'Keep `docs/a.md`.',
    },
    {
      condition: 'a chapter it sees has a marker that owns the file too',
      found: [],
      globs: 'LICENSE.md',
      statement: 'Keep `LICENSE.md`.',
    },
    {
      condition: 'it writes a name with no dot or slash',
      found: [],
      globs: 'Makefile',
      statement: 'Keep `Makefile`.',
    },
    {
      condition: 'it writes a name with a space',
      found: [],
      globs: 'docs/a b.md',
      statement: 'Keep `docs/a b.md`.',
    },
    {
      condition: 'it writes a media type',
      found: [],
      globs: 'text/plain',
      statement: 'Send `text/plain`.',
    },
    {
      condition: 'it writes a media type with its parameters',
      found: [],
      globs: 'text/plain;charset=utf-8',
      statement: 'Send `text/plain;charset=utf-8`.',
    },
    {
      condition: 'its path holds a wildcard',
      found: [],
      globs: 'src/*/a.md',
      statement: 'Keep `src/*/a.md`.',
    },
    {
      condition: 'it writes the root alone',
      found: [],
      globs: '""',
      statement: 'Keep `/`.',
    },
    {
      condition: 'its path reads a parameter',
      found: [],
      globs: 'README.md',
      statement: `Keep \`\${parameter.factory-word}/README.md\`.`,
    },
    {
      condition: 'the marker that owns the file holds a mark in another glob',
      found: [],
      globs: `docs/a.md, "\${parameter.factory-word}/a.md"`,
      statement: 'Keep `docs/a.md`.',
    },
    {
      condition: 'the marker that owns the file holds a wildcard name in another glob',
      found: [],
      globs: 'docs/a.md, src/*.ts',
      statement: 'Keep `docs/a.md`.',
    },
  ])(
    "should find a code span that writes a path only another chapter's marker owns when $condition",
    ({ found, globs, statement }) => {
      // Arrange
      const literals = buildLiterals({
        markers: [
          readMarker('react', `{ id: react-file, concept: code, glob: [${globs}] }`),
          readMarker('python', '{ id: python-file, concept: code, glob: [docs/b.md] }'),
          readMarker('core', '{ id: licence, concept: code, glob: [LICENSE.md] }'),
          readMarker('react', '{ id: patternless, concept: code }'),
        ],
        rules: [
          buildStatement(statement),
        ],
      });

      // Act
      const { findings } = listSpanFindings(words, literals);

      // Assert
      expect(findings).toStrictEqual(found);
    },
  );

  it.each<{
    readonly condition: string;
    readonly findings: readonly Finding[];
    readonly parameters: readonly ParameterRecord[];
    readonly rules: readonly RuleRecord[];
  }>([
    {
      condition: 'the parameters are not in the order of their ids',
      findings: [
        buildHouseForm('keep-it', 'factory-word', 'create'),
        buildHouseForm('keep-it', 'out-name', 'out'),
      ],
      parameters: [
        buildParameter('out-name', 'out'),
        buildParameter('factory-word', 'create'),
      ],
      rules: [
        buildStatement('Put `out/` in `create`.'),
      ],
    },
    {
      condition: "it writes the value its chapter sets, not the parameter's default",
      findings: [
        buildHouseForm('keep-it', 'factory-word', 'make'),
      ],
      parameters: [
        buildParameter('factory-word', 'create'),
      ],
      rules: [
        buildStatement('Name it `make`.'),
      ],
    },
    {
      condition: 'it names a concept and the rule that reads the parameter names none',
      findings: [
        buildHouseForm('keep-it', 'factory-word', 'create'),
      ],
      parameters: [
        buildParameter('factory-word', 'create'),
      ],
      rules: [
        buildStatement(`Read \${parameter.factory-word}.`),
        buildStatement('Name it `create`.', 'function'),
      ],
    },
    {
      condition: 'it reads the parameter too',
      findings: [],
      parameters: [
        buildParameter('factory-word', 'create'),
      ],
      rules: [
        buildStatement(`Use \${parameter.factory-word} or \`create\`.`),
      ],
    },
    {
      condition: 'it sees no chapter that defines the parameter',
      findings: [],
      parameters: [
        buildParameter('py-word', 'create', {
          chapter: 'python',
        }),
      ],
      rules: [
        buildStatement('Name it `create`.'),
      ],
    },
    {
      condition: 'it writes as a folder a value that ends in slashes',
      findings: [
        buildHouseForm('keep-it', 'out-name', 'out//'),
      ],
      parameters: [
        buildParameter('out-name', 'out//'),
      ],
      rules: [
        buildStatement('Put it in `out/`.'),
      ],
    },
    {
      condition: 'it writes as a folder a value of two folders',
      findings: [
        buildHouseForm('keep-it', 'out-name', 'docs/out'),
      ],
      parameters: [
        buildParameter('out-name', 'docs/out'),
      ],
      rules: [
        buildStatement('Put it in `docs/out/`.'),
      ],
    },
    {
      condition: 'it writes the value of a list parameter',
      findings: [],
      parameters: [
        buildParameter('factory-word', 'create', {
          type: ParameterType.List,
        }),
      ],
      rules: [
        buildStatement('Name it `create`.'),
      ],
    },
    {
      condition: 'a text parameter holds a list',
      findings: [],
      parameters: [
        buildParameter('out-name', [
          'create',
        ]),
      ],
      rules: [
        buildStatement('Name it `create`.'),
      ],
    },
    {
      condition: 'its concept is no kin of the concept of the rules that read the parameter',
      findings: [],
      parameters: [
        buildParameter('test-word', 'spec'),
      ],
      rules: [
        buildStatement(READS_TEST_WORD, 'test'),
        buildStatement('Name it `spec`.', 'function'),
      ],
    },
    {
      condition: 'its concept is kin of one concept of the rules that read the parameter',
      findings: [
        buildHouseForm('keep-it', 'test-word', 'spec'),
      ],
      parameters: [
        buildParameter('test-word', 'spec'),
      ],
      rules: [
        buildStatement(READS_TEST_WORD, 'test'),
        buildStatement(READS_TEST_WORD, 'code'),
        buildStatement('Name it `spec`.', 'function'),
      ],
    },
    {
      condition: 'it names no concept and the rules that read the parameter name one',
      findings: [
        buildHouseForm('keep-it', 'test-word', 'spec'),
      ],
      parameters: [
        buildParameter('test-word', 'spec'),
      ],
      rules: [
        buildStatement(READS_TEST_WORD, 'test'),
        buildStatement('Name it `spec`.'),
      ],
    },
  ])(
    "should find a code span that writes a text parameter's value when $condition",
    ({ findings, parameters, rules }) => {
      // Act
      const found = listSpanFindings(
        words,
        buildLiterals({
          parameters,
          rules,
        }),
      );

      // Assert
      expect(found).toStrictEqual({
        findings,
        notes: [],
      });
    },
  );
});

describe('listDefaultFindings', () => {
  it.each<{
    readonly chapter?: string;
    readonly condition: string;
    readonly found: readonly Finding[];
    readonly parameters: readonly ParameterRecord[];
    readonly rules?: readonly RuleRecord[];
  }>([
    {
      condition: 'two parameters hold the one value',
      found: [
        buildDefault('function', 'spec'),
      ],
      parameters: [
        buildParameter('factory-word', 'spec'),
        buildParameter('test-word', 'spec'),
      ],
    },
    {
      chapter: 'typescript',
      condition: "it writes the value its chapter sets, not the parameter's default",
      found: [
        buildDefault('function', 'make'),
      ],
      parameters: [
        buildParameter('factory-word', 'create'),
      ],
    },
    {
      condition: 'it sees no chapter that defines the parameter',
      found: [],
      parameters: [
        buildParameter('py-word', 'spec', {
          chapter: 'python',
        }),
      ],
    },
    {
      condition: 'it writes the value of a list parameter',
      found: [],
      parameters: [
        buildParameter('test-word', 'spec', {
          type: ParameterType.List,
        }),
      ],
    },
    {
      condition: 'a text parameter holds a list',
      found: [],
      parameters: [
        buildParameter('test-word', [
          'spec',
        ]),
      ],
    },
    {
      condition: 'it is no kin of the concept of the rules that read the parameter',
      found: [],
      parameters: [
        buildParameter('test-word', 'spec'),
      ],
      rules: [
        buildStatement(READS_TEST_WORD, 'test'),
      ],
    },
    {
      condition: 'it is kin of one concept of the rules that read the parameter',
      found: [
        buildDefault('function', 'spec'),
      ],
      parameters: [
        buildParameter('test-word', 'spec'),
      ],
      rules: [
        buildStatement(READS_TEST_WORD, 'test'),
        buildStatement(READS_TEST_WORD, 'code'),
      ],
    },
  ])(
    "should find each default a concept's definition writes as a code span when $condition",
    ({ chapter = 'core', found, parameters, rules = [] }) => {
      // Arrange
      const concept = readConcept(
        `{ id: function, chapter: ${chapter}, definition: A **function** is named \`make\` or \`spec\`. }`,
      );

      // Act
      const findings = listDefaultFindings(
        words,
        buildLiterals({
          parameters,
          rules,
        }),
        [
          concept,
        ],
      );

      // Assert
      expect(findings).toStrictEqual(found);
    },
  );
});

describe('listLayoutFindings', () => {
  it("should find each fixture and pattern of a marker that restates the presets' layout", () => {
    // Arrange
    const longFixture = `.droneey/constitution/presets.gen/${'deep/'.repeat(20)}x.md`;
    const buildRestated = prepareFinding(LawFamily.Lints, FindingCode.LayoutRestated);

    // Act
    const found = listLayoutFindings([
      readMarker(
        'core',
        `{ id: presets, glob: [src, .droneey/**], pos: [${longFixture}], neg: [src/a.ts] }`,
      ),
      readMarker(
        'core',
        '{ id: generated, pos: [a.md], neg: [home/constitution/presets.gen/a.md] }',
      ),
    ]);

    // Assert
    expect(found).toStrictEqual([
      buildRestated('presets', 'marker', longFixture.slice(0, 80), FindingReason.PosFixture),
      buildRestated('presets', 'marker', '.droneey', FindingReason.Pattern),
      buildRestated(
        'generated',
        'marker',
        'home/constitution/presets.gen/a.md',
        FindingReason.NegFixture,
      ),
    ]);
  });
});
