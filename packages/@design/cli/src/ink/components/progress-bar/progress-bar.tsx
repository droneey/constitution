import type { ReactElement } from 'react';

import { Box, Text } from 'ink';

import type { ProgressContent } from '../../../text';
import { BAR_CELLS, BAR_FILLED, BAR_LEFT, computeShare } from '../../../text';
import { Space, Tone } from '../../../theme';
import { useTheme } from '../../providers';

interface ProgressBarProps {
  readonly progress: ProgressContent;
}

/**
 * Draws the same content as `formatProgress`, with a bar of 20 cells after the label that a screen
 * reader skips.
 */
function ProgressBar({ progress }: ProgressBarProps): ReactElement {
  const theme = useTheme();
  const { filledCells, percent } = computeShare(progress);

  return (
    <Box
      aria-role='progressbar'
      gap={theme.space[Space.GapXs]}
    >
      <Text>{progress.label}</Text>
      <Text aria-hidden>
        {theme.paint(Tone.Accent, BAR_FILLED.repeat(filledCells))}
        {theme.paint(Tone.Muted, BAR_LEFT.repeat(BAR_CELLS - filledCells))}
      </Text>
      <Text>{`${progress.done}/${progress.total}`}</Text>
      <Text>{theme.paint(Tone.Muted, `(${percent}%)`)}</Text>
    </Box>
  );
}

export { ProgressBar };
