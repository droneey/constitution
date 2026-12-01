import type { YamlValue } from '@droneey/constitution-model';
import { describeFinding, describeInputProblem } from '@droneey/constitution-model';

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
import type { LeafPath, ProjectFolder } from '../../domain/shared/value-objects';
import { LeafPath as Leaves, Tree } from '../../domain/shared/value-objects';
import { ExitCode } from '../constants';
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

const writeLeaf = (leaf: LeafPath): string => JSON.stringify(Leaves.write(leaf));

const writeNode = (node: YamlValue): string => {
  const plain = Tree.convertToPlain(node);

  return plain === undefined ? ABSENT : JSON.stringify(plain);
};

const writeReported = (label: string, { leaf, path }: ReportedLeaf): string =>
  `${label} ${path} ${writeLeaf(leaf)}`;

const writeOverwritten = (label: string, overwritten: OverwrittenLeaf): string =>
  `${writeReported(label, overwritten)} ${FROM} ${writeNode(overwritten.before)} ${TO} ${writeNode(overwritten.after)}`;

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

const writeRefusal = (refusal: Refusal): readonly string[] => [
  `${REFUSED} ${refusal.code}`,
  ...refusal.paths.map((path) => `  ${path}`),
  ...refusal.leaves.map((leaf) => `  ${writeLeaf(leaf)}`),
  ...refusal.findings.map(
    (finding) =>
      `  ${finding.family} ${finding.code} ${finding.subject}: ${describeFinding(finding)}`,
  ),
  READ_AGAIN,
];

const writeFailure = (failure: Failure, project: ProjectFolder): Report => {
  switch (failure.kind) {
    case FailureKind.NoRepository:
      return {
        code: ExitCode.Usage,
        document: {
          failure,
        },
        errors: [
          `${NO_REPOSITORY} ${project}`,
          RUN_FROM_PROJECT,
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
          `${NO_PROJECT} ${project}`,
          RUN_FROM_PROJECT,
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
          INPUT_REFUSED,
          ...failure.problems.map((problem) => `  ${describeInputProblem(problem)}`),
          READ_AGAIN,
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
        errors: writeRefusal(failure.refusal),
        lines: [],
      };
  }
};

const writeNotes = (notes: PresetsWrite['notes']): readonly string[] =>
  notes.map(
    (note) => `${NOTE} ${note.family} ${note.code} ${note.subject}: ${describeFinding(note)}`,
  );

const listHeld = (held: readonly HeldChange[]): readonly string[] => [
  HELD,
  ...held.flatMap((change) =>
    change.kind === HeldKind.Remove
      ? [
          `  ${REMOVE} ${change.path}`,
          ...(change.now ?? '').split('\n').flatMap((line) =>
            line === ''
              ? []
              : [
                  `    ${line}`,
                ],
          ),
        ]
      : change.leaves.map((leaf) => `  ${writeOverwritten(OVERWRITE, leaf)}`),
  ),
];

const listFailedHook = ({ code, command, output, unit }: FailedHook): readonly string[] => [
  `${HOOK_FAILED} ${unit === '' ? ROOT_UNIT : unit}: ${command} (${code === undefined ? NO_EXIT : `${EXIT} ${code}`})`,
  ...output.split('\n').flatMap((line) =>
    line === ''
      ? []
      : [
          `    ${line}`,
        ],
  ),
];

const writeWrite = (written: PresetsWrite): Report => ({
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
          ...listHeld(written.held),
          HELD_HINT,
        ]),
    ...written.failedHooks.flatMap(listFailedHook),
    ...writeNotes(written.notes),
  ],
  lines: [
    ...written.written.map((path) => `${WRITTEN} ${path}`),
    ...written.removed.map((path) => `${REMOVED} ${path}`),
    ...written.overwritten.map((leaf) => writeOverwritten(OVERWRITTEN, leaf)),
    ...written.left.map((leaf) => writeReported(LEFT, leaf)),
  ],
});

const writeDeclined = (written: PresetsWrite): Report => ({
  ...writeWrite(written),
  errors: [
    DECLINED,
    ...writeNotes(written.notes),
  ],
});

const writeDifference = (difference: Drifted): string =>
  [
    `${DIFFERS} ${difference.kind} ${difference.path}`,
    ...difference.leaves.map(writeLeaf),
    ...('imported' in difference
      ? [
          `${OVERRIDING} ${difference.imported}`,
        ]
      : []),
  ].join(' ');

const shapeDifference = (difference: Drifted): unknown => ({
  ...difference,
  leaves: difference.leaves.map((leaf) => Leaves.write(leaf)),
});

const writeCheck = (checked: PresetsCheck): Report => ({
  code: checked.differences.length === 0 ? ExitCode.Success : ExitCode.Differs,
  document: {
    differences: checked.differences.map(shapeDifference),
    notes: checked.notes,
  },
  errors: [
    ...(checked.differences.some(Difference.checkIsRepaired)
      ? [
          RUN_WRITE,
        ]
      : []),
    ...writeNotes(checked.notes),
  ],
  lines: checked.differences.map(writeDifference),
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
