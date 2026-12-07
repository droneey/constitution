import { accentPropertyPrefix } from '../constants';
import type { AccentScale } from '../value-objects';

/**
 * Writes `scale` as a stylesheet that sets each step's custom property on `:root`, so every role
 * of the accent follows it; `ThemeProvider` mounts the same one.
 */
const createAccentStylesheet = (scale: AccentScale): string => {
  const declarations = Object.entries(scale).map(
    ([step, colour]) => `${accentPropertyPrefix}-${step}: oklch(${colour.join(' ')});`,
  );

  return `:root {${declarations.join('')}}`;
};

export { createAccentStylesheet };
