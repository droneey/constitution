// Why: sets aside spec-found-from-its-units-path:
// a proof drives the published entries over book-standard and the acceptance fixtures,
// too slow for the unit and mutation runs, so it lives in tests/proofs, which test:proofs runs.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import type { Value, ValuesInForce } from '@droneey/constitution-model';
import {
  createAnswerBook,
  createFindValueInForce,
  createListBoundRules,
  createYamlReader,
  InputStatus,
  ParameterStatus,
  parseValueQuestion,
} from '@droneey/constitution-model';

import { FIXTURES } from './acceptance.fixtures';
import {
  declarationNames,
  declarationsFolder,
  readExpectedEntries,
  readFiles,
  readLibrary,
} from './book-files.fixtures';

const ports = {
  yamlReader: createYamlReader(),
};
const book = {
  book: readFiles(join(FIXTURES, 'book')),
  library: readLibrary(join(FIXTURES, 'book')),
};
const library = readLibrary(join(FIXTURES, 'declarations'));

const TARGET_UNBOUND = 'target_unbound';

// Why: expected.yaml writes the fixture book's own ids bare,
// while the model writes every id `<book>/<id>`.
const readBare = (id: string): string => id.replace(/^fixture\//, '');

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

const listAnswers = (): ReadonlySet<string> => {
  const answers = createAnswerBook(ports)(book);

  const write = (question: string, subject: string, detail: unknown): string =>
    [
      question,
      subject,
      JSON.stringify(detail),
    ].join('|');

  const bindings = declarationNames.flatMap((name) => {
    const binding = createListBoundRules(ports)({
      declaration: {
        name,
        text: readFileSync(join(declarationsFolder, name, 'constitution.yaml'), 'utf8'),
      },
      library,
    });

    return [
      ...binding.rules.map(({ level, rule }) =>
        write('binding', name, {
          binds: {
            rule: readBare(rule),
            level,
          },
        }),
      ),
      ...binding.tightens.map(([rule, target]) =>
        write('binding', name, {
          tightens: {
            rule: readBare(rule),
            target: readBare(target),
          },
        }),
      ),
      ...binding.targetsUnbound.map(([rule, target]) =>
        write('binding', name, {
          [TARGET_UNBOUND]: {
            rule: readBare(rule),
            target: readBare(target),
          },
        }),
      ),
      ...binding.values.map(({ parameter, value: strictest }) =>
        write('binding', name, {
          value: {
            parameter: readBare(parameter),
            value: writeValue(strictest),
          },
        }),
      ),
    ];
  });

  return new Set([
    ...answers.unmetered.map((rule) => write('unmetered', rule, '')),
    ...answers.candidates.map(([a, b]) => write('candidates', a, b)),
    ...answers.unreached.map(({ about, isHeldWhole, rule }) =>
      write('metric', rule, {
        [isHeldWhole ? 'unreached_held_whole' : 'unreached']: {
          concept: about,
        },
      }),
    ),
    ...answers.conceptsWithoutContent.map((concept) =>
      write('location', concept, 'no_content_marker'),
    ),
    ...answers.reachedOnlyByPath.map((rule) => write('location', rule, 'reached_only_by_path')),
    ...bindings,
  ]);
};

const readField = (entry: unknown, field: string): unknown =>
  typeof entry === 'object' && entry !== null ? Reflect.get(entry, field) : undefined;

// Why: expected.yaml writes an answer as {question, subject, detail},
// a detail's fields in the order the answers above are written, so the two compare as JSON.
const readEntries = (key: string): readonly string[] =>
  readExpectedEntries(key).map((entry) =>
    [
      String(readField(entry, 'question')),
      String(readField(entry, 'subject')),
      JSON.stringify(readField(entry, 'detail')),
    ].join('|'),
  );

interface InForceRow {
  readonly conditions: readonly string[];
  readonly declared: readonly string[];
  readonly parameter: string;
  readonly path: string | undefined;
  readonly values: readonly string[];
}

const readTexts = (raw: unknown): readonly string[] => (Array.isArray(raw) ? raw.map(String) : []);

// Why: expected.yaml writes a row as {parameter, conditions, chapters, file, values},
// the unit's chapters being what it declares and the file the path read for.
const readInForce = (): readonly InForceRow[] =>
  readExpectedEntries('in_force').map((entry) => {
    const path = readField(entry, 'file');

    return {
      conditions: readTexts(readField(entry, 'conditions')),
      declared: readTexts(readField(entry, 'chapters')),
      parameter: String(readField(entry, 'parameter')),
      path: typeof path === 'string' ? path : undefined,
      values: [
        ...readTexts(readField(entry, 'values')),
      ].sort(),
    };
  });

const writeInForce = (answer: ValuesInForce): readonly string[] =>
  answer.status === ParameterStatus.Known
    ? answer.values.map(writeValue).map(String).sort()
    : [
        answer.status,
      ];

// Why: a row the model refuses, or whose parameter it does not know,
// gives what no row's values equal, so it fails.
const findInForce = (row: InForceRow): readonly string[] => {
  const question = parseValueQuestion({
    book,
    reading: row,
  });

  return question.status === InputStatus.Parsed
    ? writeInForce(createFindValueInForce(ports)(question.input))
    : question.problems.map((problem) => problem.path);
};

describe('answering a book besides its laws', () => {
  const answers = listAnswers();

  it.each(readEntries('answers'))('should answer %s', (answer) => {
    // Act
    const isAnswered = answers.has(answer);

    // Assert
    expect(isAnswered).toBe(true);
  });

  it.each(readEntries('absent_answers'))('should not answer %s', (answer) => {
    // Act
    const isAnswered = answers.has(answer);

    // Assert
    expect(isAnswered).toBe(false);
  });

  it.each(readInForce())('should give the values in force of $parameter at $path', (row) => {
    // Act
    const found = findInForce(row);

    // Assert
    expect(found).toStrictEqual([
      ...row.values,
    ]);
  });
});
