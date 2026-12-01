import { Command } from 'commander';

import { PRESETS_SUMMARY, presetsDescription } from './presets.messages';

const createPresetsCommand = (): Command =>
  new Command('presets').summary(PRESETS_SUMMARY).description(presetsDescription);

export { createPresetsCommand };
