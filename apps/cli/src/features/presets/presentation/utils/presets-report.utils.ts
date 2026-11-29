import { describeFinding, describeInputProblem } from '@droneey/constitution-model';

import type { PresetsCheck, PresetsWrite } from '../../application/use-cases';
import type { Difference } from '../../domain/drift/value-objects';
import type { Failure, Refusal } from '../../domain/generation/value-objects';
import { FailureKind } from '../../domain/generation/value-objects';
import type { ReportedLeaf } from '../../domain/root-files/value-objects';
import type { LeafPath } from '../../domain/shared/value-objects';
import { LeafPath as Leaves } from '../../domain/shared/value-objects';
import { ExitCode } from './exit-code.constants';
import {
  DIFFERS,
  INPUT_REFUSED,
  LEFT,
  NO_PROJECT,
  NO_REPOSITORY,
  NOTE,
  OVERWRITTEN,
  REFUSED,
  REMOVED,
  RUN_WRITE,
  WRITTEN,
} from './presets-report.messages';

/** A report's lines for the standard output and the standard error, and the code the run ends with. */
interface Report {
  readonly code: ExitCode;
  readonly errors: readonly string[];
  readonly lines: readonly string[];
}

const writeLeaf = (leaf: LeafPath): string => JSON.stringify(Leaves.write(leaf));

const writeReported = (label: string, { leaf, path }: ReportedLeaf): string =>
  `${label} ${path} ${writeLeaf(leaf)}`;

const writeRefusal = (refusal: Refusal): readonly string[] => [
  `${REFUSED} ${refusal.code}`,
  ...refusal.paths.map((path) => `  ${path}`),
  ...refusal.leaves.map((leaf) => `  ${writeLeaf(leaf)}`),
  ...refusal.findings.map(
    (finding) =>
      `  ${finding.family} ${finding.code} ${finding.subject}: ${describeFinding(finding)}`,
  ),
];

const writeFailure = (failure: Failure, project: string): Report => {
  switch (failure.kind) {
    case FailureKind.NoRepository:
      return {
        code: ExitCode.Usage,
        errors: [
          `${NO_REPOSITORY} ${project}`,
        ],
        lines: [],
      };
    case FailureKind.NoProject:
      return {
        code: ExitCode.Usage,
        errors: [
          `${NO_PROJECT} ${project}`,
        ],
        lines: [],
      };
    case FailureKind.InputRefused:
      return {
        code: ExitCode.Usage,
        errors: [
          INPUT_REFUSED,
          ...failure.problems.map((problem) => `  ${describeInputProblem(problem)}`),
        ],
        lines: [],
      };
    case FailureKind.Refused:
      return {
        code: ExitCode.Failure,
        errors: writeRefusal(failure.refusal),
        lines: [],
      };
  }
};

const writeNotes = (notes: PresetsWrite['notes']): readonly string[] =>
  notes.map(
    (note) => `${NOTE} ${note.family} ${note.code} ${note.subject}: ${describeFinding(note)}`,
  );

const writeWrite = (written: PresetsWrite): Report => ({
  code: ExitCode.Success,
  errors: [],
  lines: [
    ...written.written.map((path) => `${WRITTEN} ${path}`),
    ...written.removed.map((path) => `${REMOVED} ${path}`),
    ...written.overwritten.map((leaf) => writeReported(OVERWRITTEN, leaf)),
    ...written.left.map((leaf) => writeReported(LEFT, leaf)),
    ...writeNotes(written.notes),
  ],
});

const writeDifference = ({ kind, leaves, path }: Difference): string =>
  [
    `${DIFFERS} ${kind} ${path}`,
    ...leaves.map(writeLeaf),
  ].join(' ');

const writeCheck = (checked: PresetsCheck): Report => ({
  code: checked.differences.length === 0 ? ExitCode.Success : ExitCode.Failure,
  errors: [],
  lines: [
    ...checked.differences.map(writeDifference),
    ...(checked.differences.length === 0
      ? []
      : [
          RUN_WRITE,
        ]),
    ...writeNotes(checked.notes),
  ],
});

/** Where a report is printed: the standard output and error, and the exit the run ends with. */
interface ReportPrinter {
  readonly exit: (code: ExitCode) => void;
  readonly write: (text: string) => void;
  readonly writeError: (text: string) => void;
}

const print = (printer: ReportPrinter, report: Report): void => {
  for (const line of report.lines) {
    printer.write(`${line}\n`);
  }

  for (const line of report.errors) {
    printer.writeError(`${line}\n`);
  }

  printer.exit(report.code);
};

const PresetsReport = {
  print,
  writeCheck,
  writeFailure,
  writeWrite,
};

export { PresetsReport };
