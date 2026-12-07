import { ThemeMode } from '#/output';

import { DESIGN_TOKENS } from '../../constants';
import type { TerminalTokens } from '../../types';

const defaultBrand = DESIGN_TOKENS[ThemeMode.Light].brand;

const createTokens = (
  overrides: Partial<TerminalTokens> = {},
): Readonly<Record<ThemeMode, TerminalTokens>> => {
  const tokens: TerminalTokens = {
    accent: {
      'text.accent': '600',
    },
    brand: {
      ...defaultBrand,
      '300': '#00ff00',
      '600': '#0000ff',
    },
    colour: {
      'text.danger': '#ff0000',
      'text.info': '#ff0000',
      'text.muted': '#ff0000',
      'text.success': '#ff0000',
      'text.warning': '#ff0000',
    },
    durationsMs: {
      '100': 50,
    },
    spacingsPx: {
      'inset.xs': 8,
      'inset.sm': 16,
      'gap.xs': 8,
      'gap.sm': 16,
    },
    ...overrides,
  };

  return {
    [ThemeMode.Light]: tokens,
    [ThemeMode.Dark]: tokens,
  };
};

export { createTokens, defaultBrand };
