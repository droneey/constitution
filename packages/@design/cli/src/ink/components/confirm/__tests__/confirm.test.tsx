import { describe, expect, it, mock } from 'bun:test';

import type { ComponentProps, ReactElement } from 'react';

import { formatGolden, readGoldenFileText } from '#/__tests__/golden.fixtures';
import {
  englishWords,
  Key,
  pressKeys,
  readScreenReaderOutput,
  renderFrame,
  renderWithTheme,
} from '#/ink/__tests__/ink.fixtures';
import { ConfirmWords } from '#/ink/components/confirm';

import { Confirm } from '../confirm';

const ukrainian = ConfirmWords.create({
  no: 'ні',
  yes: 'Так',
});

const createConfirm = (overrides: Partial<ComponentProps<typeof Confirm>> = {}): ReactElement => (
  <Confirm
    isYesDefault
    message='Overwrite?'
    onInterrupt={mock()}
    onSubmit={mock()}
    words={englishWords}
    {...overrides}
  />
);

describe('Confirm', () => {
  it('should draw and read out the question and its answers, the default in capitals and read out as checked, as the golden file shows them', async () => {
    // Act
    const golden = formatGolden({
      'yes by default': renderFrame(createConfirm()),
      'no by default': renderFrame(
        createConfirm({
          isYesDefault: false,
        }),
      ),
      'yes by default, in Ukrainian': renderFrame(
        createConfirm({
          words: ukrainian,
        }),
      ),
      'no by default, in Ukrainian': renderFrame(
        createConfirm({
          isYesDefault: false,
          words: ukrainian,
        }),
      ),
      'read out': readScreenReaderOutput(createConfirm()),
      'read out, no by default, in Ukrainian': readScreenReaderOutput(
        createConfirm({
          isYesDefault: false,
          words: ukrainian,
        }),
      ),
    });

    // Assert
    expect(golden).toBe(await readGoldenFileText(new URL('confirm.golden.txt', import.meta.url)));
  });

  it.each([
    {
      condition: 'the key of yes',
      answer: true,
      key: 'y',
      words: englishWords,
    },
    {
      condition: 'the key of yes in capitals',
      answer: true,
      key: 'Y',
      words: englishWords,
    },
    {
      condition: 'the key of no',
      answer: false,
      key: 'n',
      words: englishWords,
    },
    {
      condition: 'Enter, no being the default',
      answer: false,
      key: Key.Enter,
      words: englishWords,
    },
    {
      condition: 'the key of yes in Ukrainian',
      answer: true,
      key: 'т',
      words: ukrainian,
    },
    {
      condition: 'the key of no in Ukrainian, in capitals',
      answer: false,
      key: 'Н',
      words: ukrainian,
    },
  ])('should answer $answer when $condition is pressed', async ({ answer, key, words }) => {
    // Arrange
    const onSubmit = mock();
    const { stdin } = renderWithTheme(
      createConfirm({
        isYesDefault: false,
        onSubmit,
        words,
      }),
    );

    // Act
    await pressKeys(stdin, [
      key,
    ]);

    // Assert
    expect(onSubmit.mock.calls).toStrictEqual([
      [
        answer,
      ],
    ]);
  });

  it.each([
    {
      condition: 'keys that are no answer, Ctrl with them or not, are pressed',
      keys: [
        'x',
        'c',
        Key.CtrlA,
      ],
      words: englishWords,
    },
    {
      condition: 'the English keys are pressed for Ukrainian words',
      keys: [
        'y',
        'n',
      ],
      words: ukrainian,
    },
  ])('should neither answer nor interrupt when $condition', async ({ keys, words }) => {
    // Arrange
    const onSubmit = mock();
    const onInterrupt = mock();
    const { stdin } = renderWithTheme(
      createConfirm({
        onInterrupt,
        onSubmit,
        words,
      }),
    );

    // Act
    await pressKeys(stdin, keys);

    // Assert
    expect({
      interrupts: onInterrupt.mock.calls,
      submitted: onSubmit.mock.calls,
    }).toStrictEqual({
      interrupts: [],
      submitted: [],
    });
  });

  it('should interrupt when Ctrl-C is pressed', async () => {
    // Arrange
    const onInterrupt = mock();
    const { stdin } = renderWithTheme(
      createConfirm({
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
});
