import { HIT_LIMIT_EXIT_CODE, HIT_LIMIT_VARIABLE } from './hit-limit.constants.ts';
import type { StrykerScope } from './stryker-namespace.types.ts';

interface HitLimitHost {
  readonly env: Readonly<Record<string, string | undefined>>;
  readonly exit: (code: number) => void;
  readonly globalScope: StrykerScope;
}

// Why: the mutant run writes a whole number of hits, or `Infinity` for a mutant with no limit.
const HIT_LIMIT_PATTERN = /^(?:\d+|Infinity)$/u;

/**
 * @throws {RangeError} when the run hands no hit limit,
 * as a `bun test` the runner did not start
 */
const parseHitLimit = (text: string | undefined): number => {
  if (!HIT_LIMIT_PATTERN.test(String(text))) {
    // Stryker disable next-line StringLiteral: the message only a person reads
    throw new RangeError(`${HIT_LIMIT_VARIABLE} holds no hit limit`);
  }

  return Number(text);
};

// Why: Stryker's instrumented code counts each hit of the active mutant in the namespace's hit
// count, and a mutant that runs away, as in a loop that never ends, passes the limit Stryker sets
// from its hits in the dry run; the run ends the moment it does, as a spec that catches the error
// the instrumented code throws would let the loop run on, and a run that stops at its first
// failure runs no hook after it.
/**
 * @throws {RangeError} when the run hands no hit limit,
 * as a `bun test` the runner did not start
 */
const limitHits = (host: HitLimitHost): void => {
  const hitLimit = parseHitLimit(host.env[HIT_LIMIT_VARIABLE]);
  host.globalScope.__stryker__ ??= {};
  const namespace = host.globalScope.__stryker__;
  let hitCount = 0;

  Object.defineProperty(namespace, 'hitCount', {
    get: () => hitCount,
    set: (count: number) => {
      hitCount = count;

      if (hitCount > hitLimit) {
        host.exit(HIT_LIMIT_EXIT_CODE);
      }
    },
  });
};

export { limitHits };
