import type { PresetsWrite } from '../commands/write-presets';

const buildWrite = (overrides: Partial<PresetsWrite> = {}): PresetsWrite => ({
  failedHooks: [],
  held: [],
  left: [],
  notes: [],
  overwritten: [],
  removed: [],
  written: [],
  ...overrides,
});

export { buildWrite };
