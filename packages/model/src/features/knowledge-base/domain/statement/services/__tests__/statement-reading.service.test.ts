import { describe, expect, it } from 'bun:test';

import { buildReadBook } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildDeclaration,
  buildRule,
  buildVocabulary,
} from '../../../book/value-objects/__tests__/std-book.fixtures';
import type { YamlValue } from '../../../document/value-objects';
import { readYaml } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import {
  markBook,
  markFiles,
  pythonUnit,
} from '../../../marker/services/__tests__/unit-marking.fixtures';
import type { ValuesInForce } from '../../../parameter/value-objects';
import { ParameterStatus } from '../../../parameter/value-objects';
import { buildNumber } from '../../../parameter/value-objects/__tests__/parameter.fixtures';
import { PartKind } from '../../value-objects';
import {
  buildCodePart,
  buildTextPart,
} from '../../value-objects/__tests__/statement-parts.fixtures';
import type {
  InlinePart,
  Statement,
  StatementPart,
  StatementsReading,
} from '../statement-reading.service';
import { readStatements, StatementStatus } from '../statement-reading.service';

interface StatementReading {
  readonly rule: string;
  readonly unit: StatementsReading['unit'];
}

const readStatement = (
  books: Parameters<typeof readStatements>[0],
  { rule, unit }: StatementReading,
): readonly Statement[] =>
  readStatements(books, {
    rules: [
      rule,
    ],
    unit,
  });

const library = [
  markBook,
];

const buildThing = (id: string): YamlValue =>
  readYaml(
    `{ id: ${id}, preferred: ${id}, definition: 'A **${id}** is a thing.', admitted: [thing], kind-of: ~, part-of: [], with: [] }`,
  );

const pythonBook = buildReadBook('mark', {
  ...markFiles,
  'languages/@python/_code/rules/thing-kept.md': buildRule({
    concept: 'code',
    level: 'must',
    statement: `Every **thing** is kept by \`\${parameter.width}\`.`,
  }),
  'languages/@python/_code/vocabulary.yaml': buildVocabulary({
    concepts: [
      buildThing('zeta'),
      buildThing('alpha'),
    ],
  }),
});

const buildWidth = (number: number): ValuesInForce => ({
  status: ParameterStatus.Known,
  values: [
    buildNumber(number),
  ],
});

const buildTerm = (written: string, ...concepts: readonly string[]): StatementPart => ({
  concepts,
  kind: PartKind.Term,
  written,
});

const buildWidthPart = (inForce: ValuesInForce): InlinePart => ({
  inForce,
  kind: PartKind.Parameter,
  parameter: 'width',
});

const buildStatement = (
  demand: readonly StatementPart[],
  exempt?: readonly StatementPart[],
): Statement => ({
  demand,
  exempt,
  status: StatementStatus.Read,
});

const buildKept = (width: ValuesInForce): Statement =>
  buildStatement(
    [
      buildTextPart('Every '),
      buildTerm('code', 'mark/code'),
      buildTextPart(' is kept under '),
      buildCodePart(buildWidthPart(width), buildTextPart('/')),
      buildTextPart(' by '),
      buildCodePart(buildWidthPart(width)),
      buildTextPart('. '),
    ],
    [
      buildTerm('manifest', 'mark/manifest'),
      buildTextPart('.'),
    ],
  );

const unknown: Statement = {
  status: StatementStatus.Unknown,
};

describe('readStatements', () => {
  it.each<{
    readonly condition: string;
    readonly reading: StatementReading;
    readonly statement: Statement;
  }>([
    {
      condition: 'it is read for no file under its own conditions',
      reading: {
        rule: 'mark/code-kept',
        unit: undefined,
      },
      statement: buildKept(buildWidth(8)),
    },
    {
      condition: "it is read in a unit for a file whose place python's value holds in",
      reading: {
        rule: 'mark/code-kept',
        unit: {
          path: 'src/a.py',
          record: pythonUnit,
        },
      },
      statement: buildKept(buildWidth(4)),
    },
    {
      condition: 'it is read in a unit for no file',
      reading: {
        rule: 'mark/code-kept',
        unit: {
          path: undefined,
          record: pythonUnit,
        },
      },
      statement: buildKept(buildWidth(8)),
    },
    {
      condition: 'the unit declares no book that holds the parameter',
      reading: {
        rule: 'mark/code-kept',
        unit: {
          path: undefined,
          record: buildDeclaration({}),
        },
      },
      statement: buildKept({
        status: ParameterStatus.Unknown,
      }),
    },
  ])('should read the statement as parts when $condition', ({ reading, statement }) => {
    // Act
    const read = readStatement(library, reading);

    // Assert
    expect(read).toStrictEqual([
      statement,
    ]);
  });

  it("should read a rule of a chapter under that chapter's conditions, each concept of a term in order", () => {
    // Act
    const read = readStatement(
      [
        pythonBook,
      ],
      {
        rule: 'mark/thing-kept',
        unit: undefined,
      },
    );

    // Assert
    expect(read).toStrictEqual([
      buildStatement([
        buildTextPart('Every '),
        buildTerm('thing', 'mark/alpha', 'mark/zeta'),
        buildTextPart(' is kept by '),
        buildCodePart(buildWidthPart(buildWidth(4))),
        buildTextPart('.'),
      ]),
    ]);
  });

  it('should read the statement when the library holds a book of no book record before its own', () => {
    // Act
    const read = readStatement(
      [
        {
          ...markBook,
          book: undefined,
        },
        markBook,
      ],
      {
        rule: 'mark/stop-checked',
        unit: undefined,
      },
    );

    // Assert
    expect(read.map(({ status }) => status)).toStrictEqual([
      StatementStatus.Read,
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly rule: string;
  }>([
    {
      condition: 'the book holds no such rule',
      rule: 'mark/ghost',
    },
    {
      condition: 'no book of the library has its book',
      rule: 'ghost/code-kept',
    },
    {
      condition: 'its id names no book',
      rule: 'code-kept',
    },
  ])('should answer unknown when $condition', ({ rule }) => {
    // Act
    const read = readStatement(library, {
      rule,
      unit: undefined,
    });

    // Assert
    expect(read).toStrictEqual([
      unknown,
    ]);
  });

  it('should read each rule asked, in its order, when one read asks several of one book', () => {
    // Act
    const read = readStatements(library, {
      rules: [
        'mark/code-kept',
        'mark/ghost',
        'mark/code-kept',
      ],
      unit: {
        path: 'src/a.py',
        record: pythonUnit,
      },
    });

    // Assert
    expect(read).toStrictEqual([
      buildKept(buildWidth(4)),
      unknown,
      buildKept(buildWidth(4)),
    ]);
  });

  it('should read no statement when no rule is asked', () => {
    // Act
    const read = readStatements(library, {
      rules: [],
      unit: undefined,
    });

    // Assert
    expect(read).toStrictEqual([]);
  });
});
