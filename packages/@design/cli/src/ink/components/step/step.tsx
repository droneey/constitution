import type { ReactElement } from 'react';

import { Box, Text } from 'ink';

import type { StepContent } from '../../../text';
import { DETAIL_SEPARATOR, STEP_LOOKS, StepStatus } from '../../../text';
import { Space, Tone } from '../../../theme';
import { useTheme } from '../../providers';
import { useSpinnerFrame } from '../spinner';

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
  const frame = useSpinnerFrame();
  const { glyph, tone } = STEP_LOOKS[step.status];
  const symbol =
    step.status === StepStatus.Running ? (frame ?? theme.glyphs[glyph]) : theme.glyphs[glyph];

  return (
    <Box
      aria-role='listitem'
      aria-state={{
        busy: step.status === StepStatus.Running,
      }}
      gap={theme.space[Space.GapXs]}
    >
      <Text aria-label={statusLabel}>{theme.paint(tone, symbol)}</Text>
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
