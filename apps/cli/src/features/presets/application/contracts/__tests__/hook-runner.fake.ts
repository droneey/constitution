import { HookStatus } from '..';
import type { HookRun, HookRunner } from '../hook-runner.port';

interface HookCall {
  readonly command: string;
  readonly folder: string;
}

const PASS = 'sh ./pass';

const FAIL = 'sh ./fail';

// Why: the fake runs no process; it answers by the command alone,
// as the suite's laid project would.
const answer = (command: string): HookRun => {
  const words = command.trim().split(/\s+/).join(' ');

  if (words === PASS) {
    return {
      status: HookStatus.Passed,
    };
  }

  return words === FAIL
    ? {
        code: 3,
        output: 'failed\n',
        status: HookStatus.Failed,
      }
    : {
        code: undefined,
        output: `${words}: not found`,
        status: HookStatus.Failed,
      };
};

const createHookRunnerFake = (calls: HookCall[] = []): HookRunner => ({
  run: (_project, folder, command) => {
    calls.push({
      command,
      folder,
    });

    return answer(command);
  },
});

export type { HookCall };
export { createHookRunnerFake };
