export type { FailedHook, PresetsWrite, WriteInput } from './commands/write-presets';
export { createWritePresets } from './commands/write-presets';
export type { PresetsCheck } from './queries/check-presets';
export { createCheckPresets } from './queries/check-presets';
export { Outcome, OutcomeStatus } from './shared/generate';
export type { PresetsInput } from './shared/presets-input';
export { parsePresetsInput, readFlag } from './shared/presets-input';
