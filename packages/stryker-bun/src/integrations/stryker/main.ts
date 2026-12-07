import { createStrykerPlugins } from '#/root';

/**
 * the `bun-specs` test runner, which runs with `bun test` only the specs whose imports reach a
 * mutant's file, the nearest first
 */
const strykerPlugins = createStrykerPlugins(process);

export { strykerPlugins };
