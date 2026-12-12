import type { ProjectPath } from '../../shared/value-objects';
import type { GenerationPlan } from './generation-plan.value-object';
import { Refusal, RefusalCode } from './refusal.value-object';

enum PathKind {
  Absent = 'absent',
  File = 'file',
  Link = 'link',
  Other = 'other',
}

interface Inspection {
  readonly kind: PathKind;
  readonly realPath: ProjectPath | undefined;
}

interface Confined {
  readonly isFolder: boolean;
  readonly path: ProjectPath;
}

interface Inspected extends Confined {
  readonly inspection: Inspection;
}

const listPaths = (plan: GenerationPlan, folders: readonly ProjectPath[]): readonly Confined[] => [
  ...folders.map((path) => ({
    isFolder: true,
    path,
  })),
  ...[
    ...plan.generated,
    ...plan.roots,
  ].map(({ path }) => ({
    isFolder: false,
    path,
  })),
];

// Why: a link on a path could change what lies outside the project,
// so the path refuses before anything is written.
const check = (inspected: readonly Inspected[]): Refusal | undefined => {
  const outside = inspected.filter(
    ({ inspection, path }) => inspection.kind === PathKind.Link || inspection.realPath !== path,
  );
  const unreadable = inspected.filter(
    ({ inspection, isFolder }) => !isFolder && inspection.kind === PathKind.Other,
  );

  if (outside.length > 0) {
    return Refusal.create(
      RefusalCode.PathOutside,
      outside.map(({ path }) => path),
    );
  }

  return unreadable.length > 0
    ? Refusal.create(
        RefusalCode.RootFileUnreadable,
        unreadable.map(({ path }) => path),
      )
    : undefined;
};

const Confinement = {
  check,
  listPaths,
};

export type { Inspection };
export { Confinement, PathKind };
