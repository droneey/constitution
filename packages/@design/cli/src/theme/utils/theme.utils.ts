import { Ansis } from 'ansis';

import type { ThemeMode } from '../../output';
import {
  ACCENT_TONE_ROLE,
  DESIGN_TOKENS,
  FRAME_DURATION_TOKEN,
  GLYPHS,
  PIXELS_PER_CELL,
  SPINNER_FRAMES,
  Space,
  TONE_ROLES,
  Tone,
} from '../constants';
import type { TerminalTokens, Theme, ThemeInput } from '../types';

const createThemeFromTokens = (
  { accent, output }: ThemeInput,
  tokensByMode: Readonly<Record<ThemeMode, TerminalTokens>>,
): Theme => {
  const ansis = new Ansis(output.colourLevel);
  const modeTokens = tokensByMode[output.themeMode];
  const accentStep = modeTokens.accent[ACCENT_TONE_ROLE];

  const selectHex = (tone: Tone): string =>
    tone === Tone.Accent
      ? (accent?.[accentStep] ?? modeTokens.brand[accentStep])
      : modeTokens.colour[TONE_ROLES[tone]];

  const toneHexes: Readonly<Record<Tone, string>> = {
    [Tone.Accent]: selectHex(Tone.Accent),
    [Tone.Success]: selectHex(Tone.Success),
    [Tone.Error]: selectHex(Tone.Error),
    [Tone.Warning]: selectHex(Tone.Warning),
    [Tone.Info]: selectHex(Tone.Info),
    [Tone.Muted]: selectHex(Tone.Muted),
  };

  const convertSpaceToCells = (space: Space): number =>
    Math.round(modeTokens.spacingsPx[space] / PIXELS_PER_CELL);

  return {
    glyphs: GLYPHS,
    isMotionReduced: output.isMotionReduced,
    paint: (tone: Tone, text: string): string => ansis.hex(toneHexes[tone])(text),
    space: {
      [Space.InsetXs]: convertSpaceToCells(Space.InsetXs),
      [Space.InsetSm]: convertSpaceToCells(Space.InsetSm),
      [Space.GapXs]: convertSpaceToCells(Space.GapXs),
      [Space.GapSm]: convertSpaceToCells(Space.GapSm),
    },
    spinner: {
      frames: SPINNER_FRAMES,
      intervalMs: modeTokens.durationsMs[FRAME_DURATION_TOKEN],
    },
    strong: (text: string): string => ansis.bold(text),
  };
};

/**
 * Draws the design system for one stream's `output`. An `accent` from `AccentScale.create` replaces
 * the default accent's colours; left out, the default stays. It has no effect and reads no global.
 */
const createTheme = (input: ThemeInput): Theme => createThemeFromTokens(input, DESIGN_TOKENS);

export { createTheme, createThemeFromTokens };
