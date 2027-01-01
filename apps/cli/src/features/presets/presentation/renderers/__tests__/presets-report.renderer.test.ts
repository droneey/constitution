import { describe, expect, it } from 'bun:test';

import {
  describeFinding,
  describeInputProblem,
  InputProblemCode,
} from '@droneey/constitution-model';

import { finding } from '#/__tests__/finding.fixtures';
import { markedTheme, markedThemes } from '#/__tests__/themes.fixtures';

import type { BooksCheck, PresetsCheck } from '../../../application/use-cases';
import { Outcome } from '../../../application/use-cases';
import { buildWrite } from '../../../application/use-cases/__tests__/presets-write.fixtures';
import type { Failure } from '../../../application/use-cases/shared/outcome';
import { FailureKind } from '../../../application/use-cases/shared/outcome';
import { DifferenceKind } from '../../../domain/drift/value-objects';
import type { OverwrittenLeaf } from '../../../domain/root-files/value-objects';
import { HeldKind } from '../../../domain/root-files/value-objects';
import {
  LeafPath,
  ProjectFolder,
  Refusal,
  RefusalCode,
} from '../../../domain/shared/value-objects';
import {
  readAt,
  stepToItem,
  stepToKeyed,
} from '../../../domain/shared/value-objects/__tests__/leaf-path.fixtures';
import { buildPath } from '../../../domain/shared/value-objects/__tests__/project-path.fixtures';
import { readTree } from '../../../domain/shared/value-objects/__tests__/tree.fixtures';
import { ExitCode } from '../../constants';
import {
  BOOK_BREAKS,
  BOOK_MENDED,
  BOOK_PLACES,
  DECLINED,
  HELD,
  HELD_HINT,
  HOOK_FAILED,
  INPUT_REFUSED,
  LEFT,
  LIST_CHAPTERS,
  NO_PROJECT,
  NO_REPOSITORY,
  NOTE,
  NOTES_LISTED,
  NOTES_ON,
  OVERWRITE,
  OVERWRITTEN,
  READ_AGAIN,
  REFUSED,
  RUN_FROM_PROJECT,
  RUN_WRITE,
} from '../presets-report.messages';
import type { Report } from '../presets-report.renderer';
import { PresetsReport } from '../presets-report.renderer';

const project = ProjectFolder.require('/work');

const missingRoot = {
  path: 'declarations',
  problem: InputProblemCode.RootUnitMissing,
};

const overwritten: OverwrittenLeaf = {
  leaf: readAt('a'),
  after: readTree('{x: 1}'),
  before: undefined,
  path: buildPath('a.json'),
};

const writtenFinding = `${finding.family} ${finding.code} ${describeFinding(finding)}`;

const writtenNote = `<info>ℹ</info> *${NOTE} ${finding.family} ${finding.code}*\n  ${describeFinding(finding)}`;

const hint = (text: string): string => `  <muted>→ ${text}</muted>`;

describe('PresetsReport.writeWrite', () => {
  it('should print a record a line for each written, removed, overwritten and left path, and a note for each finding, when a write is done', () => {
    // Act
    const report = PresetsReport.writeWrite(
      buildWrite({
        left: [
          {
            leaf: readAt('b'),
            path: buildPath('b.json'),
          },
        ],
        notes: [
          finding,
        ],
        overwritten: [
          overwritten,
        ],
        removed: [
          buildPath('old.json'),
        ],
        written: [
          buildPath('a.json'),
        ],
      }),
      markedThemes,
    );

    // Assert
    expect(report).toStrictEqual({
      code: ExitCode.Success,
      document: {
        failedHooks: [],
        held: [],
        left: [
          {
            leaf: LeafPath.write(readAt('b')),
            path: 'b.json',
          },
        ],
        notes: [
          finding,
        ],
        overwritten: [
          {
            leaf: LeafPath.write(readAt('a')),
            after: {
              x: 1,
            },
            before: undefined,
            path: 'a.json',
          },
        ],
        removed: [
          'old.json',
        ],
        written: [
          'a.json',
        ],
      },
      errors: [
        writtenNote,
      ],
      lines: [
        '<success>✓</success> written <accent>a.json</accent>',
        '<success>✓</success> removed <accent>old.json</accent>',
        `<warning>⚠</warning> ${OVERWRITTEN} <accent>a.json</accent> a<muted> — from absent to {"x":1}</muted>`,
        `<muted>•</muted> ${LEFT} <accent>b.json</accent> b`,
      ],
    });
  });

  it('should fail and print each failed hook with its unit, command, exit and output when a hook fails after a write', () => {
    // Act
    const report = PresetsReport.writeWrite(
      buildWrite({
        failedHooks: [
          {
            code: 3,
            command: 'bun run fix',
            output: 'one\n\ntwo\n',
            unit: buildPath(''),
          },
          {
            code: undefined,
            command: 'nope',
            output: '',
            unit: buildPath('apps/a'),
          },
        ],
      }),
      markedThemes,
    );

    // Assert
    expect([
      report.code,
      report.errors,
    ]).toStrictEqual([
      ExitCode.Failure,
      [
        `<error>✗</error> *${HOOK_FAILED} <accent>.</accent>: bun run fix (exit 3)*\n    one\n    two`,
        `<error>✗</error> *${HOOK_FAILED} <accent>apps/a</accent>: nope (no exit code)*`,
      ],
    ]);
  });

  it('should fail, list each held change with what it would destroy and name --force, when a write holds changes back', () => {
    // Act
    const report = PresetsReport.writeWrite(
      buildWrite({
        held: [
          {
            kind: HeldKind.Overwrite,
            leaves: [
              overwritten,
            ],
            path: buildPath('a.json'),
          },
          {
            kind: HeldKind.Remove,
            now: '{\n}\n',
            path: buildPath('p/stray.json'),
          },
          {
            kind: HeldKind.Remove,
            now: undefined,
            path: buildPath('p/link'),
          },
        ],
      }),
      markedThemes,
    );

    // Assert
    expect(report).toStrictEqual({
      code: ExitCode.Failure,
      document: {
        ...buildWrite(),
        held: [
          {
            kind: HeldKind.Overwrite,
            leaves: [
              {
                leaf: LeafPath.write(readAt('a')),
                after: {
                  x: 1,
                },
                before: undefined,
                path: 'a.json',
              },
            ],
            path: 'a.json',
          },
          {
            kind: HeldKind.Remove,
            path: 'p/stray.json',
            text: '{\n}\n',
          },
          {
            kind: HeldKind.Remove,
            path: 'p/link',
            text: undefined,
          },
        ],
      },
      errors: [
        [
          `<error>✗</error> *${HELD}*`,
          `  ${OVERWRITE} <accent>a.json</accent> a from absent to {"x":1}`,
          '  remove <accent>p/stray.json</accent>',
          '    {',
          '    }',
          '  remove <accent>p/link</accent>',
          hint(HELD_HINT),
        ].join('\n'),
      ],
      lines: [],
    });
  });
});

describe('PresetsReport.listHeld', () => {
  it('should warn of each held change before its person is asked', () => {
    // Act
    const listed = PresetsReport.listHeld(markedTheme, [
      {
        kind: HeldKind.Remove,
        now: 'x\n',
        path: buildPath('p/stray.json'),
      },
    ]);

    // Assert
    expect(listed).toStrictEqual([
      `<warning>⚠</warning> *${HELD}*\n  remove <accent>p/stray.json</accent>\n    x`,
    ]);
  });
});

describe('PresetsReport.writeDeclined', () => {
  it('should fail and say only that no preset was written, besides the notes, when its person declines a held write', () => {
    // Act
    const report = PresetsReport.writeDeclined(
      buildWrite({
        held: [
          {
            kind: HeldKind.Remove,
            now: undefined,
            path: buildPath('p/link'),
          },
        ],
        notes: [
          finding,
        ],
      }),
      markedThemes,
    );

    // Assert
    expect([
      report.code,
      report.errors,
    ]).toStrictEqual([
      ExitCode.Failure,
      [
        `<error>✗</error> *${DECLINED}*`,
        writtenNote,
      ],
    ]);
  });
});

describe('PresetsReport.writeInit', () => {
  it.each([
    {
      code: ExitCode.Success,
      condition: 'and name the next step when the write after it is done',
      errors: [
        'told',
        `<info>ℹ</info> *${LIST_CHAPTERS}*`,
      ],
    },
    {
      code: ExitCode.Failure,
      condition: 'and leave the rest to the write when that fails',
      errors: [
        'told',
      ],
    },
  ])('should lead with the declaration written $condition', ({ code, errors }) => {
    // Act
    const report = PresetsReport.writeInit(
      {
        declaration: buildPath('constitution.yaml'),
      },
      {
        code,
        document: 'the write',
        errors: [
          'told',
        ],
        lines: [
          'a line',
        ],
      },
      markedThemes,
    );

    // Assert
    expect(report).toStrictEqual({
      code,
      document: {
        declaration: 'constitution.yaml',
        presets: 'the write',
      },
      errors,
      lines: [
        '<success>✓</success> written <accent>constitution.yaml</accent>',
        'a line',
      ],
    });
  });
});

const noBooks = Outcome.createDone<BooksCheck>({
  books: [],
});

const writeCheck = (checked: PresetsCheck): Report =>
  PresetsReport.writeProjectCheck(
    {
      books: noBooks,
      presets: Outcome.createDone(checked),
    },
    project,
    markedThemes,
  );

const differs: PresetsCheck = {
  differences: [
    {
      kind: DifferenceKind.Missing,
      leaves: [],
      path: buildPath('c.json'),
    },
  ],
  notes: [],
};

const same: PresetsCheck = {
  differences: [],
  notes: [],
};

const broken: BooksCheck = {
  books: [
    {
      book: 'books/acme',
      findings: [
        finding,
      ],
      notes: [
        finding,
      ],
      refusal: undefined,
    },
    {
      book: 'books/kept',
      findings: [],
      notes: [],
      refusal: undefined,
    },
  ],
};

const brokenDocument = broken.books.map(({ book, findings, notes }) => ({
  book,
  findings,
  notes,
}));

const lacking = {
  code: RefusalCode.BookNotFound,
  findings: [],
  leaves: [],
  paths: [
    'std',
  ],
};

const refused: Failure = {
  kind: FailureKind.Refused,
  refusal: {
    code: RefusalCode.BookNotFound,
    findings: [],
    leaves: [],
    paths: [
      'books/acme: std',
    ],
  },
};

const brokenLine = `<error>✗</error> *<accent>books/acme</accent> ${BOOK_BREAKS}*\n  ${writtenFinding}\n${hint(BOOK_MENDED)}`;

const countedNote = `<info>ℹ</info> *${NOTES_ON} <accent>books/acme</accent>: 1${NOTES_LISTED}*`;

const refusedLine = `<error>✗</error> *${REFUSED} book-not-found*\n  <accent>books/acme: std</accent>\n${hint(BOOK_PLACES)}`;

const refusedDocument = {
  failure: refused,
};

describe('PresetsReport.writeProjectCheck', () => {
  it('should print a record a line for each difference, its leaves and the path it overrides, when a check finds differences', () => {
    // Act
    const report = writeCheck({
      differences: [
        {
          kind: DifferenceKind.Changed,
          leaves: [
            readAt('a'),
            readAt('b'),
          ],
          path: buildPath('a.json'),
        },
        {
          imported: buildPath('presets.gen/a.json'),
          kind: DifferenceKind.Shadowed,
          leaves: [],
          path: buildPath('b.json'),
        },
        {
          kind: DifferenceKind.Missing,
          leaves: [],
          path: buildPath('c.json'),
        },
        {
          kind: DifferenceKind.Changed,
          leaves: [
            readAt(),
          ],
          path: buildPath('d.sh'),
        },
      ],
      notes: [
        finding,
      ],
    });

    // Assert
    expect([
      report.lines,
      report.errors,
      report.document,
    ]).toStrictEqual([
      [
        '<warning>⚠</warning> differs changed <accent>a.json</accent><muted> — a b</muted>',
        '<warning>⚠</warning> differs shadowed <accent>b.json</accent><muted> — overriding <accent>presets.gen/a.json</accent></muted>',
        '<warning>⚠</warning> differs missing <accent>c.json</accent>',
        '<warning>⚠</warning> differs changed <accent>d.sh</accent>',
      ],
      [
        `<info>ℹ</info> *${RUN_WRITE}*`,
        writtenNote,
      ],
      {
        books: [],
        presets: {
          differences: [
            {
              kind: DifferenceKind.Changed,
              leaves: [
                LeafPath.write(readAt('a')),
                LeafPath.write(readAt('b')),
              ],
              path: 'a.json',
            },
            {
              imported: 'presets.gen/a.json',
              kind: DifferenceKind.Shadowed,
              leaves: [],
              path: 'b.json',
            },
            {
              kind: DifferenceKind.Missing,
              leaves: [],
              path: 'c.json',
            },
            {
              kind: DifferenceKind.Changed,
              leaves: [
                [],
              ],
              path: 'd.sh',
            },
          ],
          notes: [
            finding,
          ],
        },
      },
    ]);
  });

  it('should print each leaf as a dotted path, quoting each key and key value that is not a plain word, when a check finds a difference', () => {
    // Act
    const report = writeCheck({
      differences: [
        {
          kind: DifferenceKind.Changed,
          leaves: [
            readAt('rules', 'max-params'),
            readAt('$schema'),
            readAt('_a9', 'b$-_0'),
            readAt('overrides', '**/*.ts'),
            readAt('1a', 'a.b'),
            readAt('pre-commit', 'jobs', stepToKeyed('name', 'secrets')),
            readAt('l', stepToKeyed('n', 'a b')),
            readAt('extends', stepToItem('.droneey/a.jsonc')),
          ],
          path: buildPath('a.json'),
        },
      ],
      notes: [],
    });

    // Assert
    expect(report.lines).toStrictEqual([
      '<warning>⚠</warning> differs changed <accent>a.json</accent><muted> — rules.max-params $schema _a9.b$-_0 overrides["**/*.ts"] ["1a"]["a.b"] pre-commit.jobs[name=secrets] l[n="a b"] extends[=".droneey/a.jsonc"]</muted>',
    ]);
  });

  it.each<{
    readonly books: Outcome<BooksCheck>;
    readonly condition: string;
    readonly expected: Pick<Report, 'code' | 'document' | 'errors'>;
    readonly presets: Outcome<PresetsCheck>;
  }>([
    {
      books: Outcome.createDone(broken),
      condition: 'when an own book breaks a law and a file differs',
      expected: {
        code: ExitCode.Failure,
        document: {
          books: brokenDocument,
          presets: differs,
        },
        errors: [
          brokenLine,
          countedNote,
          `<info>ℹ</info> *${RUN_WRITE}*`,
        ],
      },
      presets: Outcome.createDone(differs),
    },
    {
      books: noBooks,
      condition: 'when the books are sound and a file differs',
      expected: {
        code: ExitCode.Differs,
        document: {
          books: [],
          presets: differs,
        },
        errors: [
          `<info>ℹ</info> *${RUN_WRITE}*`,
        ],
      },
      presets: Outcome.createDone(differs),
    },
    {
      books: noBooks,
      condition: 'when all is sound',
      expected: {
        code: ExitCode.Success,
        document: {
          books: [],
          presets: same,
        },
        errors: [],
      },
      presets: Outcome.createDone(same),
    },
    {
      books: Outcome.createDone(broken),
      condition: 'when an own book breaks a law and a declaration is refused',
      expected: {
        code: ExitCode.Failure,
        document: {
          books: brokenDocument,
          presets: refusedDocument,
        },
        errors: [
          brokenLine,
          countedNote,
          refusedLine,
        ],
      },
      presets: Outcome.createFailed(refused),
    },
    {
      books: Outcome.createDone({
        books: [
          {
            book: 'books/acme',
            findings: [
              finding,
            ],
            notes: [],
            refusal: lacking,
          },
          {
            book: 'books/user',
            findings: [],
            notes: [],
            refusal: lacking,
          },
        ],
      }),
      condition: 'when books lack one they require',
      expected: {
        code: ExitCode.Failure,
        document: {
          books: [
            {
              book: 'books/acme',
              findings: [
                finding,
              ],
              notes: [],
              refusal: lacking,
            },
            {
              book: 'books/user',
              findings: [],
              notes: [],
              refusal: lacking,
            },
          ],
          presets: same,
        },
        errors: [
          `<error>✗</error> *<accent>books/acme</accent> ${BOOK_BREAKS}*\n  book-not-found: <accent>std</accent>\n  ${writtenFinding}\n${hint(BOOK_PLACES)}`,
          `<error>✗</error> *<accent>books/user</accent> ${BOOK_BREAKS}*\n  book-not-found: <accent>std</accent>\n${hint(BOOK_PLACES)}`,
        ],
      },
      presets: Outcome.createDone(same),
    },
    {
      books: Outcome.createFailed({
        kind: FailureKind.NoProject,
      }),
      condition: 'when the folder holds no project, told once',
      expected: {
        code: ExitCode.Usage,
        document: {
          failure: {
            kind: FailureKind.NoProject,
          },
        },
        errors: [
          `<error>✗</error> *${NO_PROJECT} <accent>/work</accent>*\n${hint(RUN_FROM_PROJECT)}`,
        ],
      },
      presets: Outcome.createFailed({
        kind: FailureKind.NoProject,
      }),
    },
  ])(
    'should tell what the books and the files gave, each apart, $condition',
    ({ books, expected, presets }) => {
      // Act
      const { code, document, errors } = PresetsReport.writeProjectCheck(
        {
          books,
          presets,
        },
        project,
        markedThemes,
      );

      // Assert
      expect({
        code,
        document,
        errors,
      }).toStrictEqual(expected);
    },
  );
});

describe('PresetsReport.writeFailure', () => {
  it.each<{
    readonly code: ExitCode;
    readonly condition: string;
    readonly error: string;
    readonly failure: Failure;
  }>([
    {
      code: ExitCode.Usage,
      condition: 'when the folder is in no repository',
      error: `<error>✗</error> *${NO_REPOSITORY} <accent>/work</accent>*\n${hint(RUN_FROM_PROJECT)}`,
      failure: {
        kind: FailureKind.NoRepository,
      },
    },
    {
      code: ExitCode.Usage,
      condition: 'when the folder holds no project',
      error: `<error>✗</error> *${NO_PROJECT} <accent>/work</accent>*\n${hint(RUN_FROM_PROJECT)}`,
      failure: {
        kind: FailureKind.NoProject,
      },
    },
    {
      code: ExitCode.Usage,
      condition: 'when the model refuses the project',
      error: `<error>✗</error> *${INPUT_REFUSED}*\n  ${describeInputProblem(missingRoot)}\n${hint(READ_AGAIN)}`,
      failure: {
        kind: FailureKind.InputRefused,
        problems: [
          missingRoot,
        ],
      },
    },
    {
      code: ExitCode.Failure,
      condition: 'when the project is started already',
      error: `<error>✗</error> *${REFUSED} already-declared*\n  <accent>constitution.yaml</accent>\n${hint(RUN_WRITE)}`,
      failure: {
        kind: FailureKind.Refused,
        refusal: {
          code: RefusalCode.AlreadyDeclared,
          findings: [],
          leaves: [],
          paths: [
            'constitution.yaml',
          ],
        },
      },
    },
    {
      code: ExitCode.Failure,
      condition: 'when the write is refused',
      error: `<error>✗</error> *${REFUSED} root-file-uneditable*\n  <accent>a.yaml</accent>\n  ${writtenFinding}\n${hint(READ_AGAIN)}`,
      failure: {
        kind: FailureKind.Refused,
        refusal: {
          code: RefusalCode.RootFileUneditable,
          findings: [
            finding,
          ],
          leaves: [],
          paths: [
            'a.yaml',
          ],
        },
      },
    },
  ])(
    'should name what failed on the standard error and in its JSON $condition',
    ({ code, error, failure }) => {
      // Act
      const report = PresetsReport.writeFailure(failure, project, markedThemes);

      // Assert
      expect(report).toStrictEqual({
        code,
        document: {
          failure,
        },
        errors: [
          error,
        ],
        lines: [],
      });
    },
  );

  it('should name each leaf on the standard error and in its JSON when the write is refused at one', () => {
    // Act
    const { document, errors } = PresetsReport.writeFailure(
      {
        kind: FailureKind.Refused,
        refusal: Refusal.create(
          RefusalCode.RootFileUneditable,
          [
            'a.yaml',
          ],
          [
            readAt('a'),
          ],
        ),
      },
      project,
      markedThemes,
    );

    // Assert
    expect([
      document,
      errors,
    ]).toStrictEqual([
      {
        failure: {
          kind: 'refused',
          refusal: {
            code: 'root-file-uneditable',
            findings: [],
            leaves: [
              [
                {
                  k: 'a',
                },
              ],
            ],
            paths: [
              'a.yaml',
            ],
          },
        },
      },
      [
        `<error>✗</error> *${REFUSED} root-file-uneditable*\n  <accent>a.yaml</accent>\n  a\n${hint(READ_AGAIN)}`,
      ],
    ]);
  });
});
