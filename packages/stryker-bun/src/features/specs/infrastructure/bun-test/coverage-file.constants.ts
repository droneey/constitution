// Why: the dry run's `bun test` writes the coverage it recorded here, in the unit's folder, for its
// runner to read once it ends.
const COVERAGE_FILE_NAME = '.stryker-bun-coverage.json';

export { COVERAGE_FILE_NAME };
