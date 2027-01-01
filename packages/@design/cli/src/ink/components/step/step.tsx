import type { ReactElement } from 'react';

import { Box, Text } from 'ink';

import type { StepContent } from '../../../text';
import { DETAIL_SEPARATOR, STEP_LOOKS, StepStatus } from '../../../text';
import { Space, Tone } from '../../../theme';
import { useSpinnerFrame } from '../../hooks';
import { useTheme } from '../../providers';

interface StepProps {
  readonly statusLabel: string;
  readonly step: StepContent;
}

/**
 * Draws the same content as `formatStep`; a running step's glyph moves like a spinner unless motion
 * is reduced. `statusLabel` is what a screen reader says for its status, in the run's language.
 */
function Step({ statusLabel, step }: StepProps): ReactElement {
  const theme = useTheme();
  const isRunning = step.status === StepStatus.Running;
  const frame = useSpinnerFrame({
    isSpinning: isRunning,
  });
  const { glyph, tone } = STEP_LOOKS[step.status];

  return (
    <Box
      aria-role='listitem'
      aria-state={{
        busy: isRunning,
      }}
      gap={theme.space[Space.GapXs]}
    >
      <Text aria-label={statusLabel}>{theme.paint(tone, frame ?? theme.glyphs[glyph])}</Text>
      <Text>{step.label}</Text>
      {step.detail !== undefined && (
        <>
          <Text>{theme.paint(Tone.Muted, DETAIL_SEPARATOR.trim())}</Text>
          <Text>{theme.paint(Tone.Muted, step.detail)}</Text>
        </>
      )}
    </Box>
  );
}

export { Step };
