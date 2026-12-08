import { HIT_LIMIT_EXIT_CODE } from './hit-limit.constants.ts';
import type { StrykerNamespace } from './stryker-namespace.types.ts';

interface HitLimitHost {
  readonly exit: (code: number) => void;
  readonly hitLimit: number;
  readonly namespace: StrykerNamespace;
}

// Why: Stryker's instrumented code counts each hit of the active mutant in the namespace's hit
// count, and a mutant that runs away, as in a loop that never ends, passes the limit Stryker sets
// from its hits in the dry run; the run ends the moment it does, as a spec that catches the error
// the instrumented code throws would let the loop run on, and a run that stops at its first
// failure runs no hook after it.
const limitHits = (host: HitLimitHost): void => {
  let hitCount = 0;

  Object.defineProperty(host.namespace, 'hitCount', {
    get: () => hitCount,
    set: (count: number) => {
      hitCount = count;

      if (hitCount > host.hitLimit) {
        host.exit(HIT_LIMIT_EXIT_CODE);
      }
    },
  });
};

export { limitHits };
