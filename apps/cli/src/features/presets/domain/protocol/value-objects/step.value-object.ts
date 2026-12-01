import type { ProjectPath } from '../../shared/value-objects';

enum StepKind {
  RemoveFile = 'remove-file',
  WriteFile = 'write-file',
}

interface StepPlace {
  readonly expected: string | undefined;
  readonly path: ProjectPath;
  readonly temporaryFolder: ProjectPath;
}

type Step =
  | (StepPlace & {
      readonly kind: StepKind.RemoveFile;
    })
  | (StepPlace & {
      readonly kind: StepKind.WriteFile;
      readonly text: string;
    });

export type { Step };
export { StepKind };
