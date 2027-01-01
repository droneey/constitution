import type { ReactElement } from 'react';

import { Box, Text } from 'ink';

import { ELLIPSIS } from '../../../text';
import { Glyph, Space, Tone } from '../../../theme';
import { useSpinnerFrame } from '../../hooks';
import { useTheme } from '../../providers';

interface SpinnerProps {
  readonly label: string;
}

/**
 * Draws a moving frame at the theme's pace before the label and an ellipsis. While motion is
 * reduced, a still glyph stands in for the frame, as in `formatWaiting`.
 */
function Spinner({ label }: SpinnerProps): ReactElement {
  const theme = useTheme();
  const frame = useSpinnerFrame({
    isSpinning: true,
  });

  return (
    <Box
      aria-role='timer'
      aria-state={{
        busy: true,
      }}
      gap={theme.space[Space.GapXs]}
    >
      <Text aria-hidden>{theme.paint(Tone.Accent, frame ?? theme.glyphs[Glyph.Step])}</Text>
      <Text>{`${label}${ELLIPSIS}`}</Text>
    </Box>
  );
}

export { Spinner };
