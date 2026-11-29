import type { ProjectPath } from '../../shared/value-objects';

/** What a step does to a file, each member's value its name. */
enum StepKind {
  RemoveFile = 'remove-file',
  WriteFile = 'write-file',
}

/**
 * One ordered operation of a write: the file it writes or removes, the text it read there when it planned (none for an
 * absent file), which is read again and compared before the change, the new text of a write, and the unit's `.tmp/`
 * folder the new text is written through.
 */
interface Step {
  readonly expected: string | undefined;
  readonly kind: StepKind;
  readonly path: ProjectPath;
  readonly tempFolder: ProjectPath;
  readonly text: string | undefined;
}

export type { Step };
export { StepKind };
