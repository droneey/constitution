import type { Finding } from '@droneey/constitution-model';
import { describeFinding, describeInputProblem } from '@droneey/constitution-model';
import type { Theme } from '@droneey/design-cli';
import { formatFailure, formatNote, formatStep, StepStatus, Tone } from '@droneey/design-cli';

import type {
  BooksCheck,
  FailedHook,
  Failure,
  Outcome,
  PresetsCheck,
  PresetsWrite,
  ProjectInit,
} from '../../application/use-cases';
import { FailureKind, OutcomeStatus } from '../../application/use-cases';
import { Difference, DifferenceKind } from '../../domain/drift/value-objects';
import type { HeldChange } from '../../domain/root-files/value-objects';
import { HeldKind } from '../../domain/root-files/value-objects';
import type { ProjectFolder, Refusal } from '../../domain/shared/value-objects';
import { LeafPath, RefusalCode } from '../../domain/shared/value-objects';
import { ExitCode } from '../constants';
import type { ReportThemes } from '../types';
import {
  BOOK_BREAKS,
  BOOK_MENDED,
  BOOK_PLACES,
  DECLINED,
  DIFFERS,
  EXIT,
  HELD,
  HELD_HINT,
  HOOK_FAILED,
  INPUT_REFUSED,
  LEFT,
  LIST_CHAPTERS,
  NO_EXIT,
  NO_PROJECT,
  NO_REPOSITORY,
  NOTE,
  NOTES_LISTED,
  NOTES_ON,
  OVERRIDING,
  OVERWRITE,
  OVERWRITTEN,
  PATH_OUTSIDE,
  PATH_WRITTEN_TWICE,
  READ_AGAIN,
  REFUSED,
  REMOVE,
  REMOVED,
  ROOT_UNIT,
  RUN_FROM_PROJECT,
  RUN_WRITE,
  STOP_IGNORING,
  UNREADABLE,
  WRITTEN,
} from './presets-report.messages';
import {
  paintPath,
  shapeHeld,
  shapeOverwritten,
  shapeReported,
  writeChange,
  writeLeaf,
  writeReported,
} from './report-leaves.renderer';

interface Report {
  readonly code: ExitCode;
  readonly document: unknown;
  readonly errors: readonly string[];
  readonly lines: readonly string[];
}

const shapeRefusal = (refusal: Refusal): unknown => ({
  code: refusal.code,
  findings: refusal.findings,
  leaves: refusal.leaves.map((leaf) => LeafPath.write(leaf)),
  paths: refusal.paths,
});

const writeFindings = (findings: readonly Finding[]): readonly string[] =>
  findings.map((finding) => `${finding.family} ${finding.code} ${describeFinding(finding)}`);

const refusalHints: Readonly<Record<RefusalCode, string>> = {
  [RefusalCode.AlreadyDeclared]: RUN_WRITE,
  [RefusalCode.BookNotFound]: BOOK_PLACES,
  [RefusalCode.ChangedDuringWrite]: READ_AGAIN,
  [RefusalCode.FileTooLarge]: READ_AGAIN,
  [RefusalCode.Findings]: READ_AGAIN,
  [RefusalCode.PathIgnored]: STOP_IGNORING,
  [RefusalCode.PathOutside]: PATH_OUTSIDE,
  [RefusalCode.PathWrittenTwice]: PATH_WRITTEN_TWICE,
  [RefusalCode.RootFileUneditable]: READ_AGAIN,
  [RefusalCode.RootFileUnreadable]: UNREADABLE,
  [RefusalCode.Unrenderable]: READ_AGAIN,
};

const writeRefusal = (theme: Theme, refusal: Refusal): string =>
  formatFailure(theme, {
    details: [
      ...refusal.paths.map((path) => paintPath(theme, path)),
      ...refusal.leaves.map(writeLeaf),
      ...writeFindings(refusal.findings),
    ],
    hint: refusalHints[refusal.code],
    title: `${REFUSED} ${refusal.code}`,
  });

const writeUnusableFolder = (theme: Theme, title: string, project: ProjectFolder): string =>
  formatFailure(theme, {
    details: [],
    hint: RUN_FROM_PROJECT,
    title: `${title} ${paintPath(theme, project)}`,
  });

const writeFailureText = (theme: Theme, failure: Failure, project: ProjectFolder): string => {
  switch (failure.kind) {
    case FailureKind.NoRepository:
      return writeUnusableFolder(theme, NO_REPOSITORY, project);
    case FailureKind.NoProject:
      return writeUnusableFolder(theme, NO_PROJECT, project);
    case FailureKind.InputRefused:
      return formatFailure(theme, {
        details: failure.problems.map(describeInputProblem),
        hint: READ_AGAIN,
        title: INPUT_REFUSED,
      });
    case FailureKind.Refused:
      return writeRefusal(theme, failure.refusal);
  }
};

const writeFailure = (failure: Failure, project: ProjectFolder, themes: ReportThemes): Report => ({
  code: failure.kind === FailureKind.Refused ? ExitCode.Failure : ExitCode.Usage,
  document: {
    failure:
      failure.kind === FailureKind.Refused
        ? {
            kind: failure.kind,
            refusal: shapeRefusal(failure.refusal),
          }
        : failure,
  },
  errors: [
    writeFailureText(themes.error, failure, project),
  ],
  lines: [],
});

const writeNotes = (theme: Theme, notes: PresetsWrite['notes']): readonly string[] =>
  notes.map((note) =>
    formatNote(theme, {
      lines: [
        describeFinding(note),
      ],
      title: `${NOTE} ${note.family} ${note.code}`,
      tone: Tone.Info,
    }),
  );

const indentLines = (text: string): readonly string[] =>
  text.split('\n').flatMap((line) =>
    line === ''
      ? []
      : [
          `  ${line}`,
        ],
  );

const listHeldChanges = (theme: Theme, held: readonly HeldChange[]): readonly string[] =>
  held.flatMap((change) =>
    change.kind === HeldKind.Remove
      ? [
          `${REMOVE} ${paintPath(theme, change.path)}`,
          ...indentLines(change.now ?? ''),
        ]
      : change.leaves.map(
          (leaf) => `${writeReported(theme, OVERWRITE, leaf)} ${writeChange(leaf)}`,
        ),
  );

const listHeld = (theme: Theme, held: readonly HeldChange[]): readonly string[] => [
  formatNote(theme, {
    lines: listHeldChanges(theme, held),
    title: HELD,
    tone: Tone.Warning,
  }),
];

const writeFailedHook = (theme: Theme, { code, command, output, unit }: FailedHook): string =>
  formatFailure(theme, {
    details: indentLines(output),
    title: `${HOOK_FAILED} ${paintPath(theme, unit === '' ? ROOT_UNIT : unit)}: ${command} (${code === undefined ? NO_EXIT : `${EXIT} ${code}`})`,
  });

const writeWrittenPath = (theme: Theme, path: string): string =>
  formatStep(theme, {
    label: `${WRITTEN} ${paintPath(theme, path)}`,
    status: StepStatus.Done,
  });

const writeWrite = (written: PresetsWrite, themes: ReportThemes): Report => ({
  code:
    written.held.length === 0 && written.failedHooks.length === 0
      ? ExitCode.Success
      : ExitCode.Failure,
  document: {
    failedHooks: written.failedHooks,
    held: written.held.map(shapeHeld),
    left: written.left.map(shapeReported),
    notes: written.notes,
    overwritten: written.overwritten.map(shapeOverwritten),
    removed: written.removed,
    written: written.written,
  },
  errors: [
    ...(written.held.length === 0
      ? []
      : [
          formatFailure(themes.error, {
            details: listHeldChanges(themes.error, written.held),
            hint: HELD_HINT,
            title: HELD,
          }),
        ]),
    ...written.failedHooks.map((hook) => writeFailedHook(themes.error, hook)),
    ...writeNotes(themes.error, written.notes),
  ],
  lines: [
    ...written.written.map((path) => writeWrittenPath(themes.output, path)),
    ...written.removed.map((path) =>
      formatStep(themes.output, {
        label: `${REMOVED} ${paintPath(themes.output, path)}`,
        status: StepStatus.Done,
      }),
    ),
    ...written.overwritten.map((leaf) =>
      formatStep(themes.output, {
        detail: writeChange(leaf),
        label: writeReported(themes.output, OVERWRITTEN, leaf),
        status: StepStatus.Warned,
      }),
    ),
    ...written.left.map((leaf) =>
      formatStep(themes.output, {
        label: writeReported(themes.output, LEFT, leaf),
        status: StepStatus.Skipped,
      }),
    ),
  ],
});

// Why: the first declaration stays when the write after it is refused,
// so its line leads whatever that write reports.
const writeInit = (
  { declaration }: ProjectInit,
  written: Report,
  { error, output }: ReportThemes,
): Report => ({
  ...written,
  document: {
    declaration,
    presets: written.document,
  },
  errors: [
    ...written.errors,
    ...(written.code === ExitCode.Success
      ? [
          formatNote(error, {
            lines: [],
            title: LIST_CHAPTERS,
            tone: Tone.Info,
          }),
        ]
      : []),
  ],
  lines: [
    writeWrittenPath(output, declaration),
    ...written.lines,
  ],
});

const writeDeclined = (written: PresetsWrite, themes: ReportThemes): Report => ({
  ...writeWrite(written, themes),
  errors: [
    formatFailure(themes.error, {
      details: [],
      title: DECLINED,
    }),
    ...writeNotes(themes.error, written.notes),
  ],
});

const writeDifference = (theme: Theme, difference: Difference): string => {
  // Why: a file read as one text differs at its root, whose path is empty.
  const detail = [
    ...difference.leaves.map(writeLeaf),
    ...(difference.kind === DifferenceKind.Shadowed
      ? [
          `${OVERRIDING} ${paintPath(theme, difference.imported)}`,
        ]
      : []),
  ].join(' ');

  return formatStep(theme, {
    ...(detail === ''
      ? {}
      : {
          detail,
        }),
    label: `${DIFFERS} ${difference.kind} ${paintPath(theme, difference.path)}`,
    status: StepStatus.Warned,
  });
};

const shapeDifference = (difference: Difference): unknown => ({
  ...difference,
  leaves: difference.leaves.map((leaf) => LeafPath.write(leaf)),
});

const writeCheck = (checked: PresetsCheck, themes: ReportThemes): Report => ({
  code: checked.differences.length === 0 ? ExitCode.Success : ExitCode.Differs,
  document: {
    differences: checked.differences.map(shapeDifference),
    notes: checked.notes,
  },
  errors: [
    ...(checked.differences.some(Difference.checkIsRepaired)
      ? [
          formatNote(themes.error, {
            lines: [],
            title: RUN_WRITE,
            tone: Tone.Info,
          }),
        ]
      : []),
    ...writeNotes(themes.error, checked.notes),
  ],
  lines: checked.differences.map((difference) => writeDifference(themes.output, difference)),
});

const writeRefusedPaths = (theme: Theme, refusal: Refusal | undefined): readonly string[] =>
  refusal === undefined
    ? []
    : refusal.paths.map((path) => `${refusal.code}: ${paintPath(theme, path)}`);

const writeBooksCheck = ({ books }: BooksCheck, { error }: ReportThemes): Omit<Report, 'lines'> => {
  const broken = books.filter(
    ({ findings, refusal }) => findings.length > 0 || refusal !== undefined,
  );

  return {
    code: broken.length === 0 ? ExitCode.Success : ExitCode.Failure,
    document: books.map(({ refusal, ...book }) =>
      refusal === undefined
        ? book
        : {
            ...book,
            refusal: shapeRefusal(refusal),
          },
    ),
    errors: [
      ...broken.map(({ book, findings, refusal }) =>
        formatFailure(error, {
          details: [
            ...writeRefusedPaths(error, refusal),
            ...writeFindings(findings),
          ],
          hint: refusal === undefined ? BOOK_MENDED : refusalHints[refusal.code],
          title: `${paintPath(error, book)} ${BOOK_BREAKS}`,
        }),
      ),
      // Why: a book's notes never fail it and a large book holds dozens of them,
      // so they are counted here and listed in the document.
      ...books
        .filter(({ notes }) => notes.length > 0)
        .map(({ book, notes }) =>
          formatNote(error, {
            lines: [],
            title: `${NOTES_ON} ${paintPath(error, book)}: ${notes.length}${NOTES_LISTED}`,
            tone: Tone.Info,
          }),
        ),
    ],
  };
};

interface ProjectCheck {
  readonly books: Outcome<BooksCheck>;
  readonly presets: Outcome<PresetsCheck>;
}

// Why: a finding is an author's to mend and a difference a write's,
// so a run that meets both ends as the one no write repairs.
const writeProjectCheck = (
  { books, presets }: ProjectCheck,
  project: ProjectFolder,
  themes: ReportThemes,
): Report => {
  const files =
    presets.status === OutcomeStatus.Done
      ? writeCheck(presets.value, themes)
      : writeFailure(presets.failure, project, themes);

  // Why: the books are not looked for only where the project itself cannot be read,
  // which the check of its files tells.
  if (books.status !== OutcomeStatus.Done) {
    return files;
  }

  const own = writeBooksCheck(books.value, themes);

  return {
    code: own.code === ExitCode.Success ? files.code : own.code,
    document: {
      books: own.document,
      presets: files.document,
    },
    errors: [
      ...own.errors,
      ...files.errors,
    ],
    lines: files.lines,
  };
};

interface ReportPrinter {
  readonly exit: (code: ExitCode) => void;
  readonly write: (text: string) => void;
  readonly writeError: (text: string) => void;
}

const printErrors = (
  printer: Pick<ReportPrinter, 'writeError'>,
  errors: readonly string[],
): void => {
  for (const line of errors) {
    printer.writeError(`${line}\n`);
  }
};

const print = (printer: ReportPrinter, report: Report, isJson: boolean): void => {
  const lines = isJson
    ? [
        JSON.stringify(report.document),
      ]
    : report.lines;

  for (const line of lines) {
    printer.write(`${line}\n`);
  }

  printErrors(printer, report.errors);
  printer.exit(report.code);
};

const PresetsReport = {
  listHeld,
  print,
  printErrors,
  writeDeclined,
  writeFailure,
  writeInit,
  writeProjectCheck,
  writeWrite,
};

export type { Report };
export { PresetsReport };
