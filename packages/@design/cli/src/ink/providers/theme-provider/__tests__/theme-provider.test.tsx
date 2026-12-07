import { describe, expect, it } from 'bun:test';

import { createPlainOutput } from '#/__tests__/theme.fixtures';
import { renderFrame } from '#/ink/__tests__/ink.fixtures';
import { Spinner } from '#/ink/components/spinner';

import { ThemeProvider } from '../theme-provider';

describe('ThemeProvider', () => {
  it('should give its tree the theme of the output it is given', () => {
    // Arrange
    const output = createPlainOutput({
      isMotionReduced: false,
    });

    // Act
    const frame = renderFrame(
      <ThemeProvider output={output}>
        <Spinner label='lint' />
      </ThemeProvider>,
    );

    // Assert
    expect(frame).toBe('⠋ lint…');
  });
});
