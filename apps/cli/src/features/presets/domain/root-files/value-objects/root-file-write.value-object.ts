import type { FileFormat } from '@droneey/constitution-model';

import type { Difference } from '../../drift/value-objects';
import { DifferenceKind } from '../../drift/value-objects';
import type { RootFilePlan } from '../../generation/value-objects';
import { GenerationPlan, Refusal, RefusalCode } from '../../generation/value-objects';
import type { LeafPath, ProjectPath } from '../../shared/value-objects';
import type { FormatText } from '../../splice/value-objects';
import { Splice } from '../../splice/value-objects';
import { DeclinedLeaves } from './declined-leaves.value-object';
import type { CurrentTree } from './root-file-target.value-object';
import { RootFileTarget } from './root-file-target.value-object';

/** A root file as a write leaves it: its path, its text now and after the write, and what the write makes of it. */
interface RootFileOutcome {
  readonly next: string | undefined;
  readonly now: string | undefined;
  readonly path: ProjectPath;
  readonly target: RootFileTarget;
  readonly tempFolder: ProjectPath;
}

/** What a write makes of a root file is read from: its plan, its text now, and the formats. */
interface RootWriteQuestion {
  readonly formats: (format: FileFormat) => FormatText;
  readonly now: string | undefined;
  readonly plan: RootFilePlan;
}

/** A root file a write makes, or the refusal of the file. */
type RootWrite =
  | {
      readonly isWritten: true;
      readonly root: RootFileOutcome;
    }
  | {
      readonly isWritten: false;
      readonly refusal: Refusal;
    };

const refuse = (
  code: RefusalCode,
  path: ProjectPath,
  leaves: RootFileTarget['left'] = [],
): RootWrite => ({
  isWritten: false,
  refusal: Refusal.of(
    code,
    [
      path,
    ],
    leaves,
  ),
});

const readCurrent = (text: string | undefined, format: FormatText): CurrentTree | undefined => {
  const parsed = text === undefined ? undefined : format.parse(text);

  if (parsed === undefined) {
    return {
      isPresent: false,
    };
  }

  return parsed.isParsed
    ? {
        isPresent: true,
        tree: parsed.tree,
      }
    : undefined;
};

/** A root file's next text, or the refusal of a file no format can write or no splice can change. */
type NextText =
  | {
      readonly isWritten: false;
      readonly refusal: RootWrite;
    }
  | {
      readonly isWritten: true;
      readonly text: string | undefined;
    };

// Why: a root file is never written again whole: an absent one is created, any other spliced, each edit touching only
// what it owns and the text read back as the target (V#1).
const writeText = (
  question: RootWriteQuestion,
  format: FormatText,
  target: RootFileTarget,
): NextText => {
  const { now, plan } = question;
  const rendered = target.isCreated ? format.render(target.tree) : undefined;

  if (now === undefined) {
    return rendered?.isRendered === false
      ? {
          isWritten: false,
          refusal: refuse(RefusalCode.Unrenderable, plan.path),
        }
      : {
          isWritten: true,
          text: rendered?.text,
        };
  }

  const spliced = Splice.run(format, {
    edits: target.edits,
    target: target.tree,
    text: now,
  });

  return spliced.isSpliced
    ? {
        isWritten: true,
        text: spliced.text,
      }
    : {
        isWritten: false,
        refusal: refuse(RefusalCode.RootFileUneditable, plan.path, [
          spliced.leaf,
        ]),
      };
};

/**
 * Gives what a write makes of a root file: its tree read in its format, its target, and its next text, spliced or
 * created; or the refusal of a file it cannot read, write or splice.
 */
const of = (question: RootWriteQuestion): RootWrite => {
  const format = question.formats(question.plan.format);
  const current = readCurrent(question.now, format);

  if (current === undefined) {
    return refuse(RefusalCode.RootFileUnreadable, question.plan.path);
  }

  const target = RootFileTarget.target({
    answer: question.plan.answer,
    current,
    declined: DeclinedLeaves.of(question.plan),
  });
  const next = writeText(question, format, target);

  return next.isWritten
    ? {
        isWritten: true,
        root: {
          next: next.text,
          now: question.now,
          path: question.plan.path,
          target,
          tempFolder: GenerationPlan.tempFolderOf(question.plan.unit),
        },
      }
    : next.refusal;
};

/** A root file's leaf a write reports: the file and the leaf. */
interface ReportedLeaf {
  readonly leaf: LeafPath;
  readonly path: ProjectPath;
}

// Why: one difference per pair of path and kind, so a root file can be overwritten and lack a default at once.
const listDifferences = ({ path, target }: RootFileOutcome): readonly Difference[] =>
  [
    ...new Set(target.reports.map(({ kind }) => kind)),
  ].map((kind) => ({
    kind,
    leaves: target.reports.filter((report) => report.kind === kind).map(({ leaf }) => leaf),
    path,
  }));

/** The project's values a write overwrote, and the declined leaves it left as the project's. */
const listReported = (
  roots: readonly RootFileOutcome[],
): {
  readonly left: readonly ReportedLeaf[];
  readonly overwritten: readonly ReportedLeaf[];
} => ({
  left: roots.flatMap(({ path, target }) =>
    target.left.map((leaf) => ({
      leaf,
      path,
    })),
  ),
  overwritten: roots.flatMap(({ path, target }) =>
    target.reports
      .filter(({ kind }) => kind === DifferenceKind.Overwrite)
      .map(({ leaf }) => ({
        leaf,
        path,
      })),
  ),
});

const RootFileWrite = {
  listDifferences,
  listReported,
  of,
};

export type { ReportedLeaf, RootFileOutcome, RootWrite };
export { RootFileWrite };
