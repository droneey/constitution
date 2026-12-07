import { describe, expect, it } from 'bun:test';

import { formatGolden, readGoldenFileText } from '#/__tests__/golden.fixtures';
import { readScreenReaderOutput, renderFrame } from '#/ink/__tests__/ink.fixtures';

import { ProgressBar } from '../progress-bar';

const quarter = {
  done: 1,
  label: 'Files',
  total: 4,
};

describe('ProgressBar', () => {
  it('should draw the bar of the share, the count and the percentage, and read out the count without the bar, as the golden file shows them', async () => {
    // Act
    const golden = formatGolden({
      'a quarter done': renderFrame(<ProgressBar progress={quarter} />),
      'read out': readScreenReaderOutput(<ProgressBar progress={quarter} />),
    });

    // Assert
    expect(golden).toBe(
      await readGoldenFileText(new URL('progress-bar.golden.txt', import.meta.url)),
    );
  });
});
