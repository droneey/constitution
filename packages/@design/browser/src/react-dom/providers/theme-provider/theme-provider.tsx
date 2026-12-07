import type { ReactElement, ReactNode } from 'react';

import type { AccentScale } from '#/theme';
import { createAccentStylesheet } from '#/theme';

import { ACCENT_STYLESHEET } from './theme-provider.constants';

interface ThemeProviderProps {
  readonly accent?: AccentScale;
  readonly children: ReactNode;
}

/**
 * Applies `accent` to the whole document, not only to its children. Without one, the default
 * theme's accent holds.
 */
function ThemeProvider({ accent, children }: ThemeProviderProps): ReactElement {
  return (
    <>
      {accent !== undefined && (
        <style
          href={ACCENT_STYLESHEET}
          precedence='default'
        >
          {createAccentStylesheet(accent)}
        </style>
      )}
      {children}
    </>
  );
}

export { ThemeProvider };
