import { createStrykerPlugins } from '#/root';

/**
 * the `bun-specs` test runner,
 * which runs with `bun test` only the specs whose cases reached a mutant in the dry run,
 * or, for a mutant reached as the files load,
 * the specs whose imports reach its file, the nearest first
 */
const strykerPlugins = createStrykerPlugins(process);

export { strykerPlugins };
