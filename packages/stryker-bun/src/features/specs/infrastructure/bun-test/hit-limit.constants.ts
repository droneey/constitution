// Why: the mutant run passes the active mutant's hit limit to its `bun test` in this variable.
const HIT_LIMIT_VARIABLE = 'STRYKER_BUN_HIT_LIMIT';

// Why: an exit code `bun test` never ends with, so the runner tells a run past its hit limit apart.
const HIT_LIMIT_EXIT_CODE = 86;

export { HIT_LIMIT_EXIT_CODE, HIT_LIMIT_VARIABLE };
