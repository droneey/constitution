import type { ReactElement, ReactNode } from 'react';

import type { ThemeInput } from '../../../theme';
import { createTheme } from '../../../theme';
import { ThemeContext } from './theme-provider.context';

interface ThemeProviderProps extends ThemeInput {
  readonly children: ReactNode;
}

/**
 * Gives every component of the package below it, and `useTheme`, the theme `createTheme` draws from
 * this output and accent. Pass the output chosen for the stream Ink renders to: standard error,
 * unless the tree is the run's result. Without a provider, the components draw with no colour and
 * no motion.
 */
function ThemeProvider({ children, ...themeInput }: ThemeProviderProps): ReactElement {
  return <ThemeContext value={createTheme(themeInput)}>{children}</ThemeContext>;
}

export { ThemeProvider };
