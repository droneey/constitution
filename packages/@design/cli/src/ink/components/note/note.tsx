import type { ReactElement } from 'react';

import { Box, Text } from 'ink';

import type { NoteContent } from '../../../text';
import { TONE_GLYPHS } from '../../../text';
import { Space } from '../../../theme';
import { useTheme } from '../../providers';

interface NoteProps {
  readonly note: NoteContent;
  readonly toneLabel: string;
}

/**
 * Draws the same content as `formatNote`, in a rounded frame. `toneLabel` is what a screen reader
 * says for its tone, in the run's language.
 */
function Note({ note, toneLabel }: NoteProps): ReactElement {
  const theme = useTheme();

  return (
    <Box
      borderStyle='round'
      flexDirection='column'
      paddingX={theme.space[Space.InsetXs]}
    >
      <Box gap={theme.space[Space.GapXs]}>
        <Text aria-label={toneLabel}>
          {theme.paint(note.tone, theme.glyphs[TONE_GLYPHS[note.tone]])}
        </Text>
        <Text>{theme.strong(note.title)}</Text>
      </Box>
      {note.lines.map((line, index) => (
        <Text
          // biome-ignore lint/suspicious/noArrayIndexKey: the lines never move, so each one's place names it
          key={index}
        >
          {line}
        </Text>
      ))}
    </Box>
  );
}

export { Note };
