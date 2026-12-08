import type { ChangeReaderPort, FileChange } from '../change-reader.port.ts';

const createChangeReaderFake = (answer: readonly FileChange[] | undefined): ChangeReaderPort => ({
  readFileChanges: () => answer,
});

export { createChangeReaderFake };
