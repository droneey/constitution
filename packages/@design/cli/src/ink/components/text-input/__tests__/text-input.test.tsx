import { describe, expect, it, mock } from 'bun:test';

import type { ComponentProps, ReactElement } from 'react';

import { formatGolden, readGoldenFileText } from '#/__tests__/golden.fixtures';
import {
  Key,
  pressKeys,
  readScreenReaderOutput,
  renderFrame,
  renderWithTheme,
} from '#/ink/__tests__/ink.fixtures';

import { TextInput } from '../text-input';

const createTextInput = (
  overrides: Partial<ComponentProps<typeof TextInput>> = {},
): ReactElement => (
  <TextInput
    message='Name?'
    onInterrupt={mock()}
    onSubmit={mock()}
    placeholder='my-project'
    {...overrides}
  />
);

describe('TextInput', () => {
  it('should show the placeholder until a key is pressed, then what was typed, and read out the question as a text box, as the golden file shows them', async () => {
    // Arrange
    const typed = renderWithTheme(createTextInput());

    await pressKeys(typed.stdin, [
      'a',
      'b',
    ]);

    // Act
    const golden = formatGolden({
      'the placeholder before a key': renderFrame(createTextInput()),
      'what was typed': typed.lastFrame(),
      'read out': readScreenReaderOutput(createTextInput()),
    });

    // Assert
    expect(golden).toBe(
      await readGoldenFileText(new URL('text-input.golden.txt', import.meta.url)),
    );
  });

  it('should give what was typed, a Backspace taking its last character whole though beyond the basic plane, when Enter is pressed', async () => {
    // Arrange
    const onSubmit = mock();
    const { stdin } = renderWithTheme(
      createTextInput({
        onSubmit,
      }),
    );

    // Act
    await pressKeys(stdin, [
      'a',
      'b',
      '\u{1D4CE}',
      Key.Backspace,
      Key.Enter,
    ]);

    // Assert
    expect(onSubmit.mock.calls).toStrictEqual([
      [
        'ab',
      ],
    ]);
  });

  it('should interrupt when Ctrl-C is pressed', async () => {
    // Arrange
    const onInterrupt = mock();
    const { stdin } = renderWithTheme(
      createTextInput({
        onInterrupt,
      }),
    );

    // Act
    await pressKeys(stdin, [
      Key.Interrupt,
    ]);

    // Assert
    expect(onInterrupt).toHaveBeenCalledTimes(1);
  });

  it('should neither type nor interrupt when another control key is pressed', async () => {
    // Arrange
    const onInterrupt = mock();
    const onSubmit = mock();
    const { stdin } = renderWithTheme(
      createTextInput({
        onInterrupt,
        onSubmit,
      }),
    );

    // Act
    await pressKeys(stdin, [
      Key.CtrlA,
      Key.Enter,
    ]);

    // Assert
    expect({
      interrupts: onInterrupt.mock.calls.length,
      submitted: onSubmit.mock.calls,
    }).toStrictEqual({
      interrupts: 0,
      submitted: [
        [
          '',
        ],
      ],
    });
  });
});
