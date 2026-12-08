import type { YamlValue } from '@droneey/constitution-model';
import { describeFinding, describeInputProblem } from '@droneey/constitution-model';
import type { Theme } from '@droneey/design-cli';
import { formatFailure, formatNote, formatStep, StepStatus, Tone } from '@droneey/design-cli';

import type { FailedHook, PresetsCheck, PresetsWrite } from '../../application/use-cases';
import type { Difference as Drifted } from '../../domain/drift/value-objects';
import { Difference } from '../../domain/drift/value-objects';
import type { Failure, Refusal } from '../../domain/generation/value-objects';
import { FailureKind } from '../../domain/generation/value-objects';
import type {
  HeldChange,
  OverwrittenLeaf,
  ReportedLeaf,
} from '../../domain/root-files/value-objects';
import { HeldKind } from '../../domain/root-files/value-objects';
import type { LeafPath, ProjectFolder, Segment } from '../../domain/shared/value-objects';
import { LeafPath as Leaves, Tree } from '../../domain/shared/value-objects';
import { ExitCode } from '../constants';
import type { ReportThemes } from '../types';
import {
  ABSENT,
  DECLINED,
  DIFFERS,
  EXIT,
  FROM,
  HELD,
  HELD_HINT,
  HOOK_FAILED,
  INPUT_REFUSED,
  LEFT,
  NO_EXIT,
  NO_PROJECT,
  NO_REPOSITORY,
  NOTE,
  OVERRIDING,
  OVERWRITE,
  OVERWRITTEN,
  READ_AGAIN,
  REFUSED,
  REMOVE,
  REMOVED,
  ROOT_UNIT,
  RUN_FROM_PROJECT,
  RUN_WRITE,
  TO,
  WRITTEN,
} from './presets-report.messages';

interface Report {
  readonly code: ExitCode;
  readonly document: unknown;
  readonly errors: readonly string[];
  readonly lines: readonly string[];
}

const PLAIN_WORD = /^[A-Za-z_$-][\w$-]*$/;

const quoteWord = (word: string): string => (PLAIN_WORD.test(word) ? word : JSON.stringify(word));

const writeSegment = (segment: Segment, index: number): string => {
  if ('k' in segment) {
    if (!PLAIN_WORD.test(segment.k)) {
      return `[${JSON.stringify(segment.k)}]`;
    }

    return index === 0 ? segment.k : `.${segment.k}`;
  }

  return 'f' in segment
    ? `[${segment.f}=${quoteWord(segment.v)}]`
    : `[=${JSON.stringify(Tree.convertToPlain(segment.i))}]`;
};

const writeLeaf = (leaf: LeafPath): string => leaf.map(writeSegment).join('');

const writeNode = (node: YamlValue): string => {
  const plain = Tree.convertToPlain(node);

  return plain === undefined ? ABSENT : JSON.stringify(plain);
};

const paintPath = (theme: Theme, path: string): string => theme.paint(Tone.Accent, path);

const writeReported = (theme: Theme, label: string, { leaf, path }: ReportedLeaf): string =>
  `${label} ${paintPath(theme, path)} ${writeLeaf(leaf)}`;

const writeChange = ({ after, before }: OverwrittenLeaf): string =>
  `${FROM} ${writeNode(before)} ${TO} ${writeNode(after)}`;

const shapeReported = ({ leaf, path }: ReportedLeaf): unknown => ({
  leaf: Leaves.write(leaf),
  path,
});

const shapeOverwritten = ({ after, before, leaf, path }: OverwrittenLeaf): unknown => ({
  after: Tree.convertToPlain(after),
  before: Tree.convertToPlain(before),
  leaf: Leaves.write(leaf),
  path,
});

const shapeHeld = (change: HeldChange): unknown =>
  change.kind === HeldKind.Remove
    ? {
        kind: change.kind,
        path: change.path,
        text: change.now,
      }
    : {
        kind: change.kind,
        leaves: change.leaves.map(shapeOverwritten),
        path: change.path,
      };

const shapeRefusal = (refusal: Refusal): unknown => ({
  code: refusal.code,
  findings: refusal.findings,
  leaves: refusal.leaves.map((leaf) => Leaves.write(leaf)),
  paths: refusal.paths,
});

const writeRefusal = (theme: Theme, refusal: Refusal): string =>
  formatFailure(theme, {
    details: [
      ...refusal.paths.map((path) => paintPath(theme, path)),
      ...refusal.leaves.map(writeLeaf),
      ...refusal.findings.map(
        (finding) =>
          `${finding.family} ${finding.code} ${finding.subject}: ${describeFinding(finding)}`,
      ),
    ],
    hint: READ_AGAIN,
    title: `${REFUSED} ${refusal.code}`,
  });

const writeUnusableFolder = (theme: Theme, title: string, project: ProjectFolder): string =>
  formatFailure(theme, {
    details: [],
    hint: RUN_FROM_PROJECT,
    title: `${title} ${paintPath(theme, project)}`,
  });

const writeFailure = (failure: Failure, project: ProjectFolder, themes: ReportThemes): Report => {
  switch (failure.kind) {
    case FailureKind.NoRepository:
      return {
        code: ExitCode.Usage,
        document: {
          failure,
        },
        errors: [
          writeUnusableFolder(themes.error, NO_REPOSITORY, project),
        ],
        lines: [],
      };
    case FailureKind.NoProject:
      return {
        code: ExitCode.Usage,
        document: {
          failure,
        },
        errors: [
          writeUnusableFolder(themes.error, NO_PROJECT, project),
        ],
        lines: [],
      };
    case FailureKind.InputRefused:
      return {
        code: ExitCode.Usage,
        document: {
          failure,
        },
        errors: [
          formatFailure(themes.error, {
            details: failure.problems.map(describeInputProblem),
            hint: READ_AGAIN,
            title: INPUT_REFUSED,
          }),
        ],
        lines: [],
      };
    case FailureKind.Refused:
      return {
        code: ExitCode.Failure,
        document: {
          failure: {
            kind: failure.kind,
            refusal: shapeRefusal(failure.refusal),
          },
        },
        errors: [
          writeRefusal(themes.error, failure.refusal),
        ],
        lines: [],
      };
  }
};

const writeNotes = (theme: Theme, notes: PresetsWrite['notes']): readonly string[] =>
  notes.map((note) =>
    formatNote(theme, {
      lines: [
        describeFinding(note),
      ],
      title: `${NOTE} ${note.family} ${note.code} ${note.subject}`,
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
    ...written.written.map((path) =>
      formatStep(themes.output, {
        label: `${WRITTEN} ${paintPath(themes.output, path)}`,
        status: StepStatus.Done,
      }),
    ),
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

const writeDifference = (theme: Theme, difference: Drifted): string => {
  const details = [
    ...difference.leaves.map(writeLeaf),
    ...('imported' in difference
      ? [
          `${OVERRIDING} ${paintPath(theme, difference.imported)}`,
        ]
      : []),
  ];

  return formatStep(theme, {
    ...(details.length === 0
      ? {}
      : {
          detail: details.join(' '),
        }),
    label: `${DIFFERS} ${difference.kind} ${paintPath(theme, difference.path)}`,
    status: StepStatus.Warned,
  });
};

const shapeDifference = (difference: Drifted): unknown => ({
  ...difference,
  leaves: difference.leaves.map((leaf) => Leaves.write(leaf)),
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
  writeCheck,
  writeDeclined,
  writeFailure,
  writeWrite,
};

export type { Report };
export { PresetsReport };
