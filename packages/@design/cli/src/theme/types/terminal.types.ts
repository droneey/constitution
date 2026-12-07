import type { Output, ThemeMode } from '../../output';
import type {
  ACCENT_TONE_ROLE,
  ColourRole,
  DESIGN_TOKENS,
  FRAME_DURATION_TOKEN,
  Glyph,
  Space,
  Tone,
} from '../constants';
import type { AccentScale } from '../value-objects';

type AccentStep = keyof (typeof DESIGN_TOKENS)[ThemeMode]['brand'];

interface TerminalTokens {
  readonly accent: Readonly<Record<typeof ACCENT_TONE_ROLE, AccentStep>>;
  readonly brand: Readonly<Record<AccentStep, string>>;
  readonly colour: Readonly<Record<ColourRole, string>>;
  readonly durationsMs: Readonly<Record<typeof FRAME_DURATION_TOKEN, number>>;
  readonly spacingsPx: Readonly<Record<Space, number>>;
}

interface Spinner {
  readonly frames: readonly string[];
  readonly intervalMs: number;
}

/**
 * The design system drawn for one stream: its colours at the output's colour level, its glyphs, its
 * spaces in terminal cells and its spinner. `paint` and `strong` return the text unchanged when the
 * output shows no colour, so a line built with them reads the same in a pipe.
 */
interface Theme {
  readonly glyphs: Readonly<Record<Glyph, string>>;
  readonly isMotionReduced: boolean;
  readonly paint: (tone: Tone, text: string) => string;
  readonly space: Readonly<Record<Space, number>>;
  readonly spinner: Spinner;
  readonly strong: (text: string) => string;
}

interface ThemeInput {
  readonly accent?: AccentScale;
  readonly output: Output;
}

export type { TerminalTokens, Theme, ThemeInput };
