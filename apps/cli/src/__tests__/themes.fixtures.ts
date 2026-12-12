import type { Theme } from '@droneey/design-cli';
import { chooseOutput, createTheme } from '@droneey/design-cli';

import type { ReportThemes } from '#/features/presets';

const plainTheme = createTheme({
  output: chooseOutput({
    env: {},
    flags: {},
    isTerminal: false,
  }),
});

// Why: a painted span reads as its tone's name around it,
// so a test sees which tone each word was given.
const markedTheme: Theme = {
  ...plainTheme,
  paint: (tone, text) => `<${tone}>${text}</${tone}>`,
  strong: (text) => `*${text}*`,
};

const plainThemes: ReportThemes = {
  error: plainTheme,
  output: plainTheme,
};

const markedThemes: ReportThemes = {
  error: markedTheme,
  output: markedTheme,
};

export { markedTheme, markedThemes, plainTheme, plainThemes };
