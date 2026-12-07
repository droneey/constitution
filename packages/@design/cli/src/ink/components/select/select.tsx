import type { ReactElement } from 'react';

import { Box, Text } from 'ink';

import { measureWidth } from '../../../text';
import { Glyph, Space, Tone } from '../../../theme';
import { useTheme } from '../../providers';
import { useSelect } from './select.hooks';
import type { SelectProps } from './select.types';

/**
 * Asks for one of the choices, each shown by its label; `onSubmit` gets the chosen one's value.
 * Each label must be unique: it names its choice. The first choice is pointed at first; Up and Down
 * move the pointer, wrapping at either end, and Enter chooses. `onInterrupt` runs on Ctrl-C, which
 * reaches it only while Ink renders with `exitOnCtrlC: false`. Mount it only while standard input
 * is a terminal and the output is not plain.
 */
function Select<T>({ choices, message, onInterrupt, onSubmit }: SelectProps<T>): ReactElement {
  const theme = useTheme();
  const pointedIndex = useSelect({
    choices,
    onInterrupt,
    onSubmit,
  });

  return (
    <Box
      aria-role='listbox'
      flexDirection='column'
    >
      <Text>{theme.strong(message)}</Text>
      {choices.map((choice, index) => (
        <Box
          aria-role='option'
          aria-state={{
            selected: index === pointedIndex,
          }}
          gap={theme.space[Space.GapXs]}
          key={choice.label}
        >
          <Box width={measureWidth(theme.glyphs[Glyph.Pointer])}>
            {index === pointedIndex && (
              <Text aria-hidden>{theme.paint(Tone.Accent, theme.glyphs[Glyph.Pointer])}</Text>
            )}
          </Box>
          <Text>
            {index === pointedIndex ? theme.paint(Tone.Accent, choice.label) : choice.label}
          </Text>
        </Box>
      ))}
    </Box>
  );
}

export { Select };
