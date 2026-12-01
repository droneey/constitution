import type { FileFormat, YamlValue } from '@droneey/constitution-model';

import type { Difference } from '../../drift/value-objects';
import { DifferenceKind } from '../../drift/value-objects';
import type { GeneratedFile, RootFilePlan } from '../../generation/value-objects';
import { GenerationPlan, Refusal, RefusalCode } from '../../generation/value-objects';
import type { ProjectPath } from '../../shared/value-objects';
import { FindStatus, LeafPath } from '../../shared/value-objects';
import type { FormatText } from '../../splice/value-objects';
import { ParseStatus, RenderStatus, Splice, SpliceStatus } from '../../splice/value-objects';
import { DeclinedLeaves } from './declined-leaves.value-object';
import type { CurrentTree } from './root-file-target.value-object';
import { RootFileTarget, TreeStatus } from './root-file-target.value-object';
import { ShadowedLeaves } from './shadowed-leaves.value-object';

interface RootFileOutcome {
  readonly current: YamlValue;
  readonly next: string | undefined;
  readonly now: string | undefined;
  readonly path: ProjectPath;
  readonly shadowed: readonly Difference[];
  readonly target: RootFileTarget;
  readonly temporaryFolder: ProjectPath;
}

interface RootWriteQuestion {
  readonly formats: (format: FileFormat) => FormatText;
  readonly generated: readonly GeneratedFile[];
  readonly now: string | undefined;
  readonly plan: RootFilePlan;
}

enum WriteStatus {
  Refused = 'refused',
  Written = 'written',
}

type RootWrite =
  | {
      readonly status: WriteStatus.Written;
      readonly root: RootFileOutcome;
    }
  | {
      readonly status: WriteStatus.Refused;
      readonly refusal: Refusal;
    };

type Refused = Extract<
  RootWrite,
  {
    readonly status: WriteStatus.Refused;
  }
>;

const refuse = (
  code: RefusalCode,
  path: ProjectPath,
  leaves: RootFileTarget['left'] = [],
): Refused => ({
  status: WriteStatus.Refused,
  refusal: Refusal.create(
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
      status: TreeStatus.Absent,
    };
  }

  return parsed.status === ParseStatus.Parsed
    ? {
        status: TreeStatus.Present,
        tree: parsed.tree,
      }
    : undefined;
};

type NextText =
  | {
      readonly status: WriteStatus.Refused;
      readonly refusal: Refused;
    }
  | {
      readonly status: WriteStatus.Written;
      readonly text: string | undefined;
    };

const writeText = (
  question: RootWriteQuestion,
  format: FormatText,
  target: RootFileTarget,
): NextText => {
  const { now, plan } = question;
  const rendered = target.isCreated ? format.render(target.tree) : undefined;

  if (now === undefined) {
    return rendered?.status === RenderStatus.Unrendered
      ? {
          status: WriteStatus.Refused,
          refusal: refuse(RefusalCode.Unrenderable, plan.path),
        }
      : {
          status: WriteStatus.Written,
          text: rendered?.text,
        };
  }

  const spliced = Splice.run(format, {
    edits: target.edits,
    target: target.tree,
    text: now,
  });

  return spliced.status === SpliceStatus.Spliced
    ? {
        status: WriteStatus.Written,
        text: spliced.text,
      }
    : {
        status: WriteStatus.Refused,
        refusal: refuse(RefusalCode.RootFileUneditable, plan.path, [
          spliced.leaf,
        ]),
      };
};

const create = (question: RootWriteQuestion): RootWrite => {
  const format = question.formats(question.plan.format);
  const current = readCurrent(question.now, format);

  if (current === undefined) {
    return refuse(RefusalCode.RootFileUnreadable, question.plan.path);
  }

  const target = RootFileTarget.decideTarget({
    answer: question.plan.answer,
    current,
    declined: DeclinedLeaves.create(question.plan),
  });
  const next = writeText(question, format, target);

  return next.status === WriteStatus.Written
    ? {
        status: WriteStatus.Written,
        root: {
          // Stryker disable next-line ConditionalExpression: an absent file has no tree, and no leaf of it is overwritten
          current: current.status === TreeStatus.Present ? current.tree : undefined,
          next: next.text,
          now: question.now,
          path: question.plan.path,
          shadowed: ShadowedLeaves.create({
            answer: question.plan.answer,
            generated: question.generated,
            path: question.plan.path,
            tree: target.tree,
            unit: question.plan.unit,
          }),
          target,
          temporaryFolder: GenerationPlan.buildTemporaryFolder(question.plan.unit),
        },
      }
    : next.refusal;
};

interface ReportedLeaf {
  readonly leaf: LeafPath;
  readonly path: ProjectPath;
}

interface OverwrittenLeaf extends ReportedLeaf {
  readonly after: YamlValue;
  readonly before: YamlValue;
}

const readLeaf = (tree: YamlValue, leaf: LeafPath): YamlValue => {
  const found = LeafPath.find(tree, leaf);

  // Stryker disable next-line ConditionalExpression: a missing leaf has no value to give
  return found.status === FindStatus.Found ? found.value : undefined;
};

const listDifferences = ({ path, shadowed, target }: RootFileOutcome): readonly Difference[] => [
  ...[
    ...new Set(target.reports.map(({ kind }) => kind)),
  ].map((kind) => ({
    kind,
    leaves: target.reports.filter((report) => report.kind === kind).map(({ leaf }) => leaf),
    path,
  })),
  ...shadowed,
];

const listReported = (
  roots: readonly RootFileOutcome[],
): {
  readonly left: readonly ReportedLeaf[];
  readonly overwritten: readonly OverwrittenLeaf[];
} => ({
  left: roots.flatMap(({ path, target }) =>
    target.left.map((leaf) => ({
      leaf,
      path,
    })),
  ),
  overwritten: roots.flatMap(({ current, path, target }) =>
    target.reports
      .filter(({ kind }) => kind === DifferenceKind.Overwrite)
      .map(({ leaf }) => ({
        after: readLeaf(target.tree, leaf),
        before: readLeaf(current, leaf),
        leaf,
        path,
      })),
  ),
});

const RootFileWrite = {
  listDifferences,
  listReported,
  create,
};

export type { OverwrittenLeaf, ReportedLeaf, RootFileOutcome, RootWrite };
export { RootFileWrite, WriteStatus };
