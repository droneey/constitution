export const createReleasesFile = (overrides: Readonly<Record<string, unknown>> = {}): unknown => ({
  latest: '0.70.0',
  versions: [
    '0.70.0',
    '0.69.2',
    '0.9.10',
  ],
  ...overrides,
});
