import type { ReactElement } from 'react';

import { Box, Text } from 'ink';

import { Glyph, Space, Tone } from '../../../theme';
import { useTheme } from '../../providers';
import { useTextInput } from './text-input.hooks';

interface TextInputProps {
  readonly message: string;
  readonly onInterrupt: () => void;
  readonly onSubmit: (answer: string) => void;
  readonly placeholder: string;
}

/**
 * Asks for a line of text, showing the placeholder muted while nothing is typed. Backspace removes
 * the last character, and Enter gives `onSubmit` the text. `onInterrupt` runs on Ctrl-C, which
 * reaches it only while Ink renders with `exitOnCtrlC: false`. Mount it only while standard input
 * is a terminal and the output is not plain.
 */
function TextInput({ message, onInterrupt, onSubmit, placeholder }: TextInputProps): ReactElement {
  const theme = useTheme();
  const typedText = useTextInput({
    onInterrupt,
    onSubmit,
  });

  const shownText = typedText === '' ? theme.paint(Tone.Muted, placeholder) : typedText;

  return (
    <Box
      aria-role='textbox'
      gap={theme.space[Space.GapXs]}
    >
      <Text>{theme.strong(message)}</Text>
      <Text aria-hidden>{theme.paint(Tone.Accent, theme.glyphs[Glyph.Pointer])}</Text>
      <Text>{shownText}</Text>
    </Box>
  );
}

export { TextInput };
