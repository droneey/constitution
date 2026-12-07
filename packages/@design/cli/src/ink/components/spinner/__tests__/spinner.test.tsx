import { describe, expect, it } from 'bun:test';

import { formatGolden, readGoldenFileText } from '#/__tests__/golden.fixtures';
import { readScreenReaderOutput, renderFrame } from '#/ink/__tests__/ink.fixtures';

import { Spinner } from '../spinner';

describe('Spinner', () => {
  it("should draw the step's symbol and the work going on when the theme holds still, and read it out without the spinner, as the golden file shows them", async () => {
    // Act
    const golden = formatGolden({
      'the theme holding still': renderFrame(<Spinner label='lint' />),
      'read out': readScreenReaderOutput(<Spinner label='lint' />),
    });

    // Assert
    expect(golden).toBe(await readGoldenFileText(new URL('spinner.golden.txt', import.meta.url)));
  });
});
