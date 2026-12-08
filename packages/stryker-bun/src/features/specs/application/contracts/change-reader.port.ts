enum FileChangeKind {
  Added = 'added',
  Modified = 'modified',
  Deleted = 'deleted',
}

interface FileChange {
  // Why: to the unit's folder; a file outside the unit starts with `..`.
  readonly filePath: string;
  readonly kind: FileChangeKind;
  // Why: the lines of a modified file of the unit, as it is now, that the change wrote or that stand
  // next to lines it removed; none for any other file.
  readonly lineNumbers: readonly number[];
}

interface ChangeReaderPort {
  // Why: the change is measured from where the work left the main line, so undefined when the
  // repository shows no such base.
  readonly readFileChanges: () => readonly FileChange[] | undefined;
}

export type { ChangeReaderPort, FileChange };
export { FileChangeKind };
