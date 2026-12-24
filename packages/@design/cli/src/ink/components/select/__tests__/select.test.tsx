import { describe, expect, it, mock } from 'bun:test';

import type { ComponentProps, ReactElement } from 'react';

import { formatGolden, readGoldenFileText } from '#/__tests__/golden.fixtures';
import { collectMarkedSpans, createMarkingTheme } from '#/__tests__/theme.fixtures';
import {
  Key,
  pressKeys,
  readScreenReaderOutput,
  renderFrame,
  renderWithTheme,
} from '#/ink/__tests__/ink.fixtures';

import { Select } from '../select';

const BUN = {
  label: 'Bun',
  value: 'bun',
} as const;
const NODE = {
  label: 'Node.js',
  value: 'node',
} as const;
const THREE_CHOICES = [
  BUN,
  NODE,
  {
    label: 'Deno',
    value: 'deno',
  },
] as const;

const createSelect = (overrides: Partial<ComponentProps<typeof Select>> = {}): ReactElement => (
  <Select
    choices={[
      BUN,
      NODE,
    ]}
    message='Runtime?'
    onInterrupt={mock()}
    onSubmit={mock()}
    {...overrides}
  />
);

describe('Select', () => {
  it('should point at the first answer when it opens, and read out the question, its answers and the one selected, as the golden file shows them', async () => {
    // Act
    const golden = formatGolden({
      opened: renderFrame(createSelect()),
      'read out': readScreenReaderOutput(createSelect()),
    });

    // Assert
    expect(golden).toBe(await readGoldenFileText(new URL('select.golden.txt', import.meta.url)));
  });

  it.each([
    {
      condition: 'Down moves to the next answer',
      moves: [
        Key.Down,
      ],
      answer: 'node',
    },
    {
      condition: 'Down past the last answer wraps to the first',
      moves: [
        Key.Down,
        Key.Down,
        Key.Down,
      ],
      answer: 'bun',
    },
    {
      condition: 'Up from the first answer wraps to the last',
      moves: [
        Key.Up,
      ],
      answer: 'deno',
    },
  ])('should give the answer the pointer is on when $condition', async ({ answer, moves }) => {
    // Arrange
    const onSubmit = mock();
    const { stdin } = renderWithTheme(
      createSelect({
        choices: THREE_CHOICES,
        onSubmit,
      }),
    );

    // Act
    await pressKeys(stdin, [
      ...moves,
      Key.Enter,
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
      condition: 'Enter falls on the last answer',
      moves: [],
      answer: 'node',
    },
    {
      condition: 'Down from the last answer wraps to the first',
      moves: [
        Key.Down,
      ],
      answer: 'bun',
    },
    {
      condition: 'Up from the last answer moves to the one before',
      moves: [
        Key.Up,
      ],
      answer: 'bun',
    },
  ])(
    'should keep the pointer on the list when the answers shrink below it and $condition',
    async ({ answer, moves }) => {
      // Arrange
      const onSubmit = mock();
      const { rerender, stdin } = renderWithTheme(
        createSelect({
          choices: THREE_CHOICES,
          onSubmit,
        }),
      );

      await pressKeys(stdin, [
        Key.Up,
      ]);
      rerender(
        createSelect({
          onSubmit,
        }),
      );

      // Act
      await pressKeys(stdin, [
        ...moves,
        Key.Enter,
      ]);

      // Assert
      expect(onSubmit.mock.calls).toStrictEqual([
        [
          answer,
        ],
      ]);
    },
  );

  it('should neither answer nor interrupt when another key, Ctrl with it or not, is pressed', async () => {
    // Arrange
    const onSubmit = mock();
    const onInterrupt = mock();
    const { stdin } = renderWithTheme(
      createSelect({
        onInterrupt,
        onSubmit,
      }),
    );

    // Act
    await pressKeys(stdin, [
      'c',
      Key.CtrlA,
    ]);

    // Assert
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onInterrupt).not.toHaveBeenCalled();
  });

  it('should draw the question in bold and the answer the pointer is on in the accent', () => {
    // Arrange
    const theme = createMarkingTheme();

    // Act
    const frame = renderFrame(createSelect(), theme);

    // Assert
    expect(collectMarkedSpans(frame)).toStrictEqual([
      [
        'strong',
        'Runtime?',
      ],
      [
        'accent',
        '›',
      ],
      [
        'accent',
        'Bun',
      ],
    ]);
  });

  it('should interrupt when Ctrl-C is pressed', async () => {
    // Arrange
    const onInterrupt = mock();
    const { stdin } = renderWithTheme(
      createSelect({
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
