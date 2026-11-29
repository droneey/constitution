import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

import { describe, expect, it } from 'bun:test';

import type {
  BookFiles,
  Evidence,
  Finding,
  InputRefusal,
  Marking,
  MarkingSubject,
  ProjectFile,
  Statement,
  StatementPart,
  Value,
  ValuesInForce,
} from '@droneey/constitution-model';
import {
  createCheckEvidence,
  createFindConceptsMarking,
  createFindValueInForce,
  createReadStatement,
  createYamlReader,
  EvidenceStatus,
  MarkingStatus,
  ParameterStatus,
  PartKind,
  parseMarkingQuestion,
  parseValueQuestion,
  StatementStatus,
  SubjectKind,
} from '@droneey/constitution-model';

import { FIXTURES } from './acceptance.fixtures';
import { readFiles } from './book-files.fixtures';
import { readBookReports, syntaxTrees } from './checks.fixtures';
import { readStandardUnits } from './standard.fixtures';

const ports = {
  syntaxTrees,
  yamlReader: createYamlReader(),
};

const checkEvidence = createCheckEvidence(ports);

const findConceptsMarking = createFindConceptsMarking(ports);

const readStatement = createReadStatement(ports);

const DECLARATION = 'constitution.yaml';

const PRESETS_FOLDER = '.droneey/constitution/presets.gen';

const presetsVariable = [
  '$',
  '{constitution.presets}',
].join('');

const projectsFolder = join(FIXTURES, 'projects');

const BOOKS = [
  'gen',
  'gen-other',
] as const;

const library: readonly BookFiles[] = BOOKS.map((name) => readFiles(join(FIXTURES, name)));

const readField = (node: unknown, field: string): unknown =>
  typeof node === 'object' && node !== null ? Reflect.get(node, field) : undefined;

const readList = (node: unknown): readonly unknown[] => (Array.isArray(node) ? node : []);

const readText = (node: unknown): string | undefined =>
  typeof node === 'string' ? node : undefined;

const golden: unknown = Bun.YAML.parse(
  readFileSync(join(FIXTURES, 'queries.expected.yaml'), 'utf8'),
);

const listGolden = (section: string): readonly unknown[] => readList(readField(golden, section));

const listFolders = (folder: string): readonly string[] =>
  readdirSync(folder).flatMap((name) => {
    const full = join(folder, name);

    if (statSync(full).isDirectory()) {
      return listFolders(full);
    }

    return name === DECLARATION
      ? [
          dirname(full),
        ]
      : [];
  });

interface Unit {
  readonly folder: string;
  readonly project: string;
}

const readUnit = (node: unknown): Unit => ({
  folder: readText(readField(node, 'folder')) ?? '',
  project: readText(readField(node, 'project')) ?? '',
});

const readDeclaration = (
  unit: Unit,
): {
  readonly name: string;
  readonly text: string;
} => ({
  name: DECLARATION,
  text: readFileSync(join(projectsFolder, unit.project, unit.folder, DECLARATION), 'utf8'),
});

const checkIsUnder = (folder: string, path: string): boolean =>
  folder === '' || path.startsWith(`${folder}/`);

// Why: a unit is handed the paths under its folder, from it, leaving out those of each unit it holds (MODEL 365).
const listUnitFiles = (unit: Unit, texts: ReadonlyMap<string, string>): readonly ProjectFile[] => {
  const root = join(projectsFolder, unit.project);
  const held = listFolders(root)
    .map((folder) => relative(root, folder))
    .filter((folder) => folder !== unit.folder && checkIsUnder(unit.folder, folder));
  const listed = readList(Bun.YAML.parse(readFileSync(join(root, 'files.yaml'), 'utf8')));

  return listed.flatMap((file) => {
    const path = readText(readField(file, 'path')) ?? '';

    if (!checkIsUnder(unit.folder, path) || held.some((folder) => checkIsUnder(folder, path))) {
      return [];
    }

    const local = unit.folder === '' ? path : path.slice(unit.folder.length + 1);

    return [
      {
        path: local,
        text: texts.get(local) ?? readText(readField(file, 'text')),
      },
    ];
  });
};

const readTexts = (node: unknown): ReadonlyMap<string, string> =>
  new Map(
    Object.entries(typeof node === 'object' && node !== null ? node : {}).map(([path, text]) => [
      path,
      String(text),
    ]),
  );

const readSubject = (node: unknown, text: string | undefined): MarkingSubject | undefined => {
  const parsed = parseMarkingQuestion({
    declaration: {
      name: DECLARATION,
      text: '',
    },
    library: [],
    subject:
      readField(node, 'kind') === SubjectKind.Event
        ? {
            chapter: readText(readField(node, 'chapter')) ?? '',
            kind: SubjectKind.Event,
            name: readText(readField(node, 'name')) ?? '',
          }
        : {
            kind: SubjectKind.Path,
            path: readText(readField(node, 'path')) ?? '',
            text: text ?? readText(readField(node, 'text')),
          },
  });

  return parsed.isParsed ? parsed.input.subject : undefined;
};

const markIn = (
  unit: Unit,
  subject: MarkingSubject | undefined,
): InputRefusal | Marking | undefined =>
  subject === undefined
    ? undefined
    : findConceptsMarking({
        declaration: readDeclaration(unit),
        library,
        subject,
      });

const writeValue = (held: Value): unknown => {
  switch (held.kind) {
    case 'list':
      return held.items;
    case 'number':
      return held.number;
    default:
      return held.text;
  }
};

const writeInForce = (inForce: ValuesInForce): unknown =>
  inForce.status === ParameterStatus.Known ? inForce.values.map(writeValue) : inForce.status;

const writePart = (part: StatementPart): unknown => {
  switch (part.kind) {
    case PartKind.Code:
      return {
        kind: part.kind,
        parts: part.parts.map(writePart),
      };
    case PartKind.Parameter:
      return {
        inForce: writeInForce(part.inForce),
        kind: part.kind,
        parameter: part.parameter,
      };
    default:
      return part;
  }
};

// Why: the golden writes a value in force by its values alone.
const writeStatement = (statement: InputRefusal | Statement): unknown =>
  !('status' in statement) || statement.status === StatementStatus.Unknown
    ? statement
    : {
        demand: statement.demand.map(writePart),
        exempt: statement.exempt?.map(writePart),
        status: statement.status,
      };

// Why: the golden writes no exemption as YAML's null, which the model spells undefined.
const readGoldenStatement = (node: unknown): unknown => {
  const answer = readField(node, 'answer');

  return readField(answer, 'exempt') === null
    ? {
        demand: readField(answer, 'demand'),
        exempt: undefined,
        status: readField(answer, 'status'),
      }
    : answer;
};

interface StatementCase {
  readonly path: string | undefined;
  readonly rule: string;
  readonly unit: Unit | undefined;
}

const readStatementCase = (node: unknown): StatementCase => {
  const unit = readField(node, 'unit');

  return {
    path: readText(readField(unit, 'path')),
    rule: readText(readField(node, 'rule')) ?? '',
    unit: unit === null ? undefined : readUnit(unit),
  };
};

const readIn = (each: StatementCase): InputRefusal | Statement =>
  readStatement({
    library,
    rule: each.rule,
    unit:
      each.unit === undefined
        ? undefined
        : {
            declaration: readDeclaration(each.unit),
            path: each.path,
          },
  });

const writeFinding = (finding: Finding): string =>
  [
    finding.family,
    finding.code,
    finding.subject,
  ].join('|');

const nameCase = (node: unknown): string => JSON.stringify(readField(node, 'unit') ?? node);

describe('checking evidence against queries.expected.yaml', () => {
  it.each(
    listGolden('evidence').map((node) => [
      nameCase(node),
      node,
    ]),
  )('should answer the first call of %s as the golden writes', (_name, node) => {
    // Arrange
    const unit = readUnit(readField(node, 'unit'));

    // Act
    const answer: unknown = checkEvidence({
      declaration: readDeclaration(unit),
      files: listUnitFiles(unit, new Map()),
      library,
    });

    // Assert
    expect(answer).toStrictEqual(readField(node, 'answer'));
  });

  it.each(
    listGolden('evidence')
      .filter((node) => readField(node, 'then') !== undefined)
      .map((node) => [
        nameCase(node),
        node,
      ]),
  )(
    'should decide the second call of %s, given the texts asked for, as the golden writes',
    (_name, node) => {
      // Arrange
      const unit = readUnit(readField(node, 'unit'));
      const then = readField(node, 'then');

      // Act
      const answer: unknown = checkEvidence({
        declaration: readDeclaration(unit),
        files: listUnitFiles(unit, readTexts(readField(then, 'texts'))),
        library,
      });

      // Assert
      expect(answer).toStrictEqual(readField(then, 'answer'));
    },
  );
});

describe('finding the concepts marking against queries.expected.yaml', () => {
  it.each(
    listGolden('marking').map((node) => [
      JSON.stringify([
        readField(node, 'unit'),
        readField(node, 'subject'),
      ]),
      node,
    ]),
  )('should mark %s as the golden writes', (_name, node) => {
    // Act
    const answer: unknown = markIn(
      readUnit(readField(node, 'unit')),
      readSubject(readField(node, 'subject'), undefined),
    );

    // Assert
    expect(answer).toStrictEqual(readField(node, 'answer'));
  });

  it.each(
    listGolden('marking')
      .filter((node) => readField(node, 'then') !== undefined)
      .map((node) => [
        JSON.stringify(readField(node, 'subject')),
        node,
      ]),
  )('should mark %s, given the text asked for, as the golden writes', (_name, node) => {
    // Arrange
    const then = readField(node, 'then');

    // Act
    const answer: unknown = markIn(
      readUnit(readField(node, 'unit')),
      readSubject(readField(node, 'subject'), readText(readField(then, 'text'))),
    );

    // Assert
    expect(answer).toStrictEqual(readField(then, 'answer'));
  });
});

describe('reading statements against queries.expected.yaml', () => {
  it.each(
    listGolden('statements').map((node) => [
      JSON.stringify([
        readField(node, 'rule'),
        readField(node, 'unit'),
      ]),
      node,
    ]),
  )('should read %s as the golden writes', (_name, node) => {
    // Act
    const answer = readIn(readStatementCase(node));

    // Assert
    expect(writeStatement(answer)).toStrictEqual(readGoldenStatement(node));
  });

  it.each(BOOKS)(
    'should give what queries.expected.yaml writes when the %s book is checked',
    (name) => {
      // Act
      const { findings } = readBookReports(join(FIXTURES, name));

      // Assert
      expect(findings.map(writeFinding).sort((a, b) => a.localeCompare(b))).toStrictEqual(
        readList(readField(readField(golden, 'books'), name))
          .map((finding) => readList(finding).map(String).join('|'))
          .sort((a, b) => a.localeCompare(b)),
      );
    },
  );
});

const checkIsMarked = (
  marking: InputRefusal | Marking | undefined,
): marking is Extract<
  Marking,
  {
    readonly status: MarkingStatus.Marked;
  }
> => marking !== undefined && 'status' in marking && marking.status === MarkingStatus.Marked;

const listConcepts = (marking: InputRefusal | Marking | undefined): readonly string[] =>
  checkIsMarked(marking) ? marking.concepts.map(({ concept }) => concept) : [];

const listMarkers = (marking: InputRefusal | Marking | undefined): readonly string[] =>
  checkIsMarked(marking) ? marking.concepts.flatMap(({ markers }) => markers) : [];

const oneUnit: Unit = {
  folder: '',
  project: 'one',
};

interface GlobFixture {
  readonly isPositive: boolean;
  readonly marker: string;
  readonly path: string;
}

const listGlobFixtures = (): readonly GlobFixture[] =>
  readFiles(join(FIXTURES, 'gen'))
    .files.filter(({ path }) => path.endsWith('markers.yaml'))
    .flatMap(({ text }) => readList(Bun.YAML.parse(text)))
    .filter((marker) => readField(marker, 'glob') !== undefined)
    .flatMap((marker) => {
      const id = `gen/${readText(readField(marker, 'id'))}`;

      const read = (side: string, isPositive: boolean): readonly GlobFixture[] =>
        readList(readField(marker, side)).map((path) => ({
          isPositive,
          marker: id,
          path: String(path).replace(presetsVariable, PRESETS_FOLDER),
        }));

      return [
        ...read('pos', true),
        ...read('neg', false),
      ];
    });

// Why: each path the golden marks with a text, in its subject or in its second call, and that text.
const listGivenTexts = (): readonly {
  readonly node: unknown;
  readonly text: string;
}[] =>
  listGolden('marking').flatMap((node) => {
    const subject = readField(node, 'subject');
    const text =
      readText(readField(subject, 'text')) ?? readText(readField(readField(node, 'then'), 'text'));

    return text === undefined
      ? []
      : [
          {
            node,
            text,
          },
        ];
  });

const readRuleChapter = (rule: string): string => {
  const [book = '', id = ''] = rule.split('/');
  const file = library
    .find(({ name }) => name === book)
    ?.files.find(({ path }) => path.endsWith(`/rules/${id}.md`));

  return /@(?<chapter>[^/]+)\/[^@]*$/.exec(file?.path ?? '')?.groups?.chapter ?? 'core';
};

const listBookParameters = (statement: InputRefusal | Statement): readonly StatementPart[] =>
  'status' in statement && statement.status === StatementStatus.Read
    ? [
        ...statement.demand,
        ...(statement.exempt ?? []),
      ].flatMap((part) => (part.kind === PartKind.Code ? part.parts : part))
    : [];

const findBookValue = (rule: string, parameter: string): unknown => {
  const [book = ''] = rule.split('/');
  const chapter = readRuleChapter(rule);
  const question = parseValueQuestion({
    book: {
      book: readFiles(join(FIXTURES, book)),
      library,
    },
    reading: {
      conditions: [
        chapter,
      ],
      declared: [
        chapter,
      ],
      parameter,
      path: undefined,
    },
  });

  return question.isParsed
    ? writeInForce(createFindValueInForce(ports)(question.input))
    : question.problems;
};

const writeBack = (parts: readonly StatementPart[]): string =>
  parts
    .map((part) => {
      switch (part.kind) {
        case PartKind.Code:
          return `\`${writeBack(part.parts)}\``;
        case PartKind.Parameter:
          return [
            '$',
            `{parameter.${part.parameter}}`,
          ].join('');
        case PartKind.Term:
          return `**${part.written}**`;
        default:
          return part.text;
      }
    })
    .join('');

const writeStatementBack = (statement: InputRefusal | Statement): string =>
  'status' in statement && statement.status === StatementStatus.Read
    ? [
        writeBack(statement.demand),
        ...(statement.exempt === undefined
          ? []
          : [
              `Exempt: ${writeBack(statement.exempt)}`,
            ]),
      ].join('')
    : JSON.stringify(statement);

const listParameters = (parts: readonly StatementPart[]): readonly string[] =>
  parts.flatMap((part) =>
    part.kind === PartKind.Parameter
      ? [
          part.parameter,
        ]
      : [],
  );

const listFilled = (parts: readonly StatementPart[]): readonly unknown[] =>
  parts.flatMap((part) =>
    part.kind === PartKind.Parameter
      ? [
          writeInForce(part.inForce),
        ]
      : [],
  );

const listRules = (): readonly {
  readonly rule: string;
  readonly statement: string;
}[] =>
  library.flatMap(({ files, name }) =>
    files.flatMap(({ path, text }) => {
      const id = /\/rules\/(?<id>[^/]+)\.md$/.exec(path)?.groups?.id;
      const statement = /^---\n[\s\S]*?\n---\n\n(?<statement>[\s\S]*?)\n+## Why/.exec(text)?.groups
        ?.statement;

      return id === undefined || statement === undefined
        ? []
        : [
            {
              rule: `${name}/${id}`,
              statement,
            },
          ];
    }),
  );

describe('the invariants of the three queries', () => {
  it.each(
    listGivenTexts().map(({ node, text }) => [
      JSON.stringify(readField(node, 'subject')),
      node,
      text,
    ]),
  )(
    'should mark %s with every concept an empty text gives, when its text is given',
    (_name, node, text) => {
      // Arrange
      const unit = readUnit(readField(node, 'unit'));
      const subject = readField(node, 'subject');

      // Act
      const withText = listConcepts(markIn(unit, readSubject(subject, String(text))));
      const withoutText = listConcepts(markIn(unit, readSubject(subject, '')));

      // Assert
      expect(withoutText.filter((concept) => !withText.includes(concept))).toStrictEqual([]);
    },
  );

  it.each(
    listGlobFixtures().map((fixture) => [
      fixture.marker,
      fixture.path,
      fixture,
    ]),
  )(
    'should mark by %s its own fixture %s as its fixtures say, in a unit that declares every chapter',
    (_marker, _path, fixture) => {
      // Act
      const markers = listMarkers(
        markIn(oneUnit, {
          kind: SubjectKind.Path,
          path: fixture.path,
          text: '',
        }),
      );

      // Assert
      expect(markers.includes(fixture.marker)).toBe(fixture.isPositive);
    },
  );

  it.each(
    listRules().map(({ rule, statement }) => [
      rule,
      statement,
    ]),
  )('should write the parts of %s back into its statement exactly', (rule, statement) => {
    // Act
    const answer = readIn({
      path: undefined,
      rule,
      unit: undefined,
    });

    // Assert
    expect(writeStatementBack(answer)).toBe(statement);
  });

  it.each(listRules().map(({ rule }) => rule))(
    'should fill each parameter of %s with what findValueInForce gives for the rule read for no file',
    (rule) => {
      // Act
      const parts = listBookParameters(
        readIn({
          path: undefined,
          rule,
          unit: undefined,
        }),
      );

      // Assert
      expect(listFilled(parts)).toStrictEqual(
        listParameters(parts).map((parameter) => findBookValue(rule, parameter)),
      );
    },
  );
});

const REPOSITORY = '../..';

const countTextsAsked = (evidence: Evidence | InputRefusal): number =>
  'status' in evidence && evidence.status === EvidenceStatus.TextsNeeded
    ? evidence.paths.length
    : 0;

describe('checking evidence over the standard book', () => {
  it('should decide or ask for texts over this repository, and say how long it took', () => {
    // Arrange
    const { declarations, standard } = readStandardUnits();
    const listed = Bun.spawnSync({
      cmd: [
        Bun.which('git') ?? 'git',
        'ls-files',
      ],
      cwd: REPOSITORY,
      env: {},
    })
      .stdout.toString()
      .split('\n')
      .filter((path) => path !== '');
    const declaration = {
      name: DECLARATION,
      text: declarations[0]?.text ?? '',
    };
    const started = performance.now();

    // Act
    const answer = checkEvidence({
      declaration,
      files: listed.map((path) => ({
        path,
        text: undefined,
      })),
      library: [
        standard,
      ],
    });
    const checked = performance.now();
    const marked = findConceptsMarking({
      declaration,
      library: [
        standard,
      ],
      subject: {
        kind: SubjectKind.Path,
        path: 'packages/model/tests/proofs/queries.test.ts',
        text: readFileSync('tests/proofs/queries.test.ts', 'utf8'),
      },
    });
    const done = performance.now();

    process.stdout.write(
      `checkEvidence over ${listed.length} paths of book-standard: ${Math.round(checked - started)} ms, ` +
        `${countTextsAsked(answer)} texts asked for; ` +
        `findConceptsMarking on one file: ${Math.round(done - checked)} ms\n`,
    );

    // Assert
    expect(checkIsMarked(marked)).toBe(true);
  }, 120_000);
});
