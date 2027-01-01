import type { ReactElement } from 'react';

import { Box, Text } from 'ink';

import { Space, Tone } from '../../../theme';
import { useTheme } from '../../providers';
import { useConfirm } from './confirm.hooks';
import type { ConfirmWords } from './value-objects';

interface ConfirmProps {
  readonly isYesDefault: boolean;
  readonly message: string;
  readonly onInterrupt: () => void;
  readonly onSubmit: (answer: boolean) => void;
  readonly words: ConfirmWords;
}

interface ShownAnswer {
  readonly isDefault: boolean;
  readonly key: string;
  readonly word: string;
}

/**
 * Asks a yes-or-no question on one line, the default's key in upper case. `onSubmit` gets true for
 * yes and false for no, and Enter gives the default. `onInterrupt` runs on Ctrl-C, which reaches it
 * only while Ink renders with `exitOnCtrlC: false`. Mount it only while standard input is a
 * terminal and the output is not plain.
 */
function Confirm({
  isYesDefault,
  message,
  onInterrupt,
  onSubmit,
  words,
}: ConfirmProps): ReactElement {
  const theme = useTheme();
  const { keys } = words;

  useConfirm({
    isYesDefault,
    keys,
    onInterrupt,
    onSubmit,
  });

  const renderAnswer = ({ isDefault, key, word }: ShownAnswer): ReactElement => (
    <Box
      aria-label={word}
      aria-role='radio'
      aria-state={{
        checked: isDefault,
      }}
    >
      <Text>{theme.paint(Tone.Muted, isDefault ? key.toUpperCase() : key)}</Text>
    </Box>
  );

  return (
    <Box
      aria-role='radiogroup'
      gap={theme.space[Space.GapXs]}
    >
      <Text>{theme.strong(message)}</Text>
      <Box>
        <Text aria-hidden>{theme.paint(Tone.Muted, '(')}</Text>
        {renderAnswer({
          isDefault: isYesDefault,
          key: keys.yes,
          word: words.yes,
        })}
        <Text aria-hidden>{theme.paint(Tone.Muted, '/')}</Text>
        {renderAnswer({
          isDefault: !isYesDefault,
          key: keys.no,
          word: words.no,
        })}
        <Text aria-hidden>{theme.paint(Tone.Muted, ')')}</Text>
      </Box>
    </Box>
  );
}

export { Confirm };
