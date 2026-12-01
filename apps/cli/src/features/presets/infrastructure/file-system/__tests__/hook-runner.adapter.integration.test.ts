import { afterAll } from 'bun:test';

import { layFolder, removeLaidFolders } from '#/__tests__/temp-folder.fixtures';

import { runHookRunnerSuite } from '../../../application/contracts/__tests__/hook-runner.suite';
import { createHookRunner } from '../hook-runner.adapter';

afterAll(removeLaidFolders);

runHookRunnerSuite({
  lay: () => ({
    project: layFolder({
      files: {
        'unit/fail': 'echo failed\nexit 3\n',
        'unit/pass': 'exit 0\n',
      },
    }),
    runner: createHookRunner(),
  }),
  name: 'the hook runner adapter over the disk',
});
