import type { ReactElement } from 'react';

import { Box, Text } from 'ink';

import type { KeyValue } from '../../../text';
import { measureKeyWidth } from '../../../text';
import { Space, Tone } from '../../../theme';
import { useTheme } from '../../providers';

interface KeyValueListProps {
  readonly pairs: readonly KeyValue[];
}

/** Draws the same content as `formatKeyValues`. Each key must be unique: it names its row. */
function KeyValueList({ pairs }: KeyValueListProps): ReactElement {
  const theme = useTheme();
  const keyWidth = measureKeyWidth(pairs);

  return (
    <Box flexDirection='column'>
      {pairs.map(([key, shown]) => (
        <Box
          gap={theme.space[Space.GapSm]}
          key={key}
        >
          <Box width={keyWidth}>
            <Text>{theme.paint(Tone.Muted, key)}</Text>
          </Box>
          <Text>{shown}</Text>
        </Box>
      ))}
    </Box>
  );
}

export { KeyValueList };
