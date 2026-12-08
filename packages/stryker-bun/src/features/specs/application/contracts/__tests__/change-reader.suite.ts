import { describe, expect, it } from 'bun:test';

import type { ChangeReaderPort, FileChange } from '../change-reader.port.ts';
import { FileChangeKind } from '../change-reader.port.ts';

// Why: a unit in the folder `unit` of its repository; from the base, the work commits a new file,
// stages a removal, leaves an edit of a file of the unit and one of the root unstaged, and writes a
// file git does not track.
const CHANGE_SCENARIO = {
  base: {
    'bun.lock': 'lock 1\n',
    'unit/src/gone.ts': 'export const gone = 1;\n',
    'unit/src/order.ts': 'a\nb\nc\nd\n',
  },
  committed: {
    'unit/src/added.ts': 'export const added = 1;\n',
  },
  removed: [
    'unit/src/gone.ts',
  ],
  untracked: {
    'unit/src/fresh.ts': 'export const fresh = 1;\n',
  },
  unstaged: {
    'bun.lock': 'lock 2\n',
    'unit/src/order.ts': 'a\nB\nc\n',
  },
} as const;

const scenarioChanges: readonly FileChange[] = [
  {
    filePath: '../bun.lock',
    kind: FileChangeKind.Modified,
    lineNumbers: [],
  },
  {
    filePath: 'src/added.ts',
    kind: FileChangeKind.Added,
    lineNumbers: [],
  },
  {
    filePath: 'src/fresh.ts',
    kind: FileChangeKind.Added,
    lineNumbers: [],
  },
  {
    filePath: 'src/gone.ts',
    kind: FileChangeKind.Deleted,
    lineNumbers: [],
  },
  {
    filePath: 'src/order.ts',
    kind: FileChangeKind.Modified,
    lineNumbers: [
      2,
      3,
      4,
    ],
  },
];

interface ChangeReaderSuiteInput {
  readonly createReader: () => ChangeReaderPort;
  readonly implementationName: string;
}

const runChangeReaderSuite = (input: ChangeReaderSuiteInput): void => {
  describe(`the ChangeReaderPort contract, kept by ${input.implementationName}`, () => {
    it('should list each file the change touches, by its path, when the work commits, stages, edits and adds files', () => {
      // Arrange
      const reader = input.createReader();

      // Act
      const fileChanges = reader.readFileChanges();

      // Assert
      expect(fileChanges).toStrictEqual(scenarioChanges);
    });
  });
};

export { CHANGE_SCENARIO, runChangeReaderSuite, scenarioChanges };
