import { describe, expect, it } from 'bun:test';

import { formatGolden, readGoldenFileText } from '#/__tests__/golden.fixtures';
import { readScreenReaderOutput, renderFrame } from '#/ink/__tests__/ink.fixtures';
import { Tone } from '#/theme';

import { Note } from '../note';

describe('Note', () => {
  it('should draw a box with the tone, the title and the lines, and read out the label of its tone and its title, as the golden file shows them', async () => {
    // Act
    const golden = formatGolden({
      'a warning': renderFrame(
        <Note
          note={{
            lines: [
              'one',
            ],
            title: 'Heads up',
            tone: Tone.Warning,
          }}
          toneLabel='warning'
        />,
      ),
      'read out': readScreenReaderOutput(
        <Note
          note={{
            lines: [],
            title: 'Heads up',
            tone: Tone.Warning,
          }}
          toneLabel='careful'
        />,
      ),
    });

    // Assert
    expect(golden).toBe(await readGoldenFileText(new URL('note.golden.txt', import.meta.url)));
  });
});
