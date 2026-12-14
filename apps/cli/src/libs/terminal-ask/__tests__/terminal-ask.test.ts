import { PassThrough } from 'node:stream';

import { describe, expect, it } from 'bun:test';

import { createTerminalAsk } from '../terminal-ask';

const QUESTION = 'Write anyway? ';

const createInput = (isTerminal: boolean) =>
  Object.assign(new PassThrough(), {
    // biome-ignore lint/style/useNamingConvention: the stream's own name
    isTTY: isTerminal,
  });

describe('createTerminalAsk', () => {
  it('should ask the question on the output and answer with the line typed', async () => {
    // Arrange
    const input = createInput(true);
    const output = new PassThrough();
    const ask = createTerminalAsk({
      input,
      output,
    });

    // Act
    const answer = ask?.(QUESTION);
    input.write('yes\n');

    // Assert
    expect({
      answer: await answer,
      asked: String(output.read()),
    }).toStrictEqual({
      answer: 'yes',
      asked: QUESTION,
    });
  });

  it('should stop reading the input once answered', async () => {
    // Arrange
    const input = createInput(true);
    const ask = createTerminalAsk({
      input,
      output: new PassThrough(),
    });
    const answer = ask?.(QUESTION);
    input.write('yes\n');
    await answer;

    // Act
    const listeners = input.listenerCount('data');

    // Assert
    expect(listeners).toBe(0);
  });

  it('should give no way to ask when the input is no terminal', () => {
    // Act
    const ask = createTerminalAsk({
      input: createInput(false),
      output: new PassThrough(),
    });

    // Assert
    expect(ask).toBeUndefined();
  });
});
