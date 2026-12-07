import { createContext } from 'react';

import { ColourLevel, OutputMode, ThemeMode } from '../../../output';
import type { Theme } from '../../../theme';
import { createTheme } from '../../../theme';

const ThemeContext = createContext<Theme>(
  createTheme({
    output: {
      colourLevel: ColourLevel.None,
      isMotionReduced: true,
      mode: OutputMode.Plain,
      themeMode: ThemeMode.Dark,
    },
  }),
);

export { ThemeContext };
