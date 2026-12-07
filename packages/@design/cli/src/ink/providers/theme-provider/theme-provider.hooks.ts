import { use } from 'react';

import type { Theme } from '../../../theme';
import { ThemeContext } from './theme-provider.context';

/**
 * The theme of the nearest `ThemeProvider` above, so a component of the caller's own draws in the
 * same colours, glyphs and spaces. With no provider it is the plain theme: no colour, no motion.
 */
const useTheme = (): Theme => use(ThemeContext);

export { useTheme };
