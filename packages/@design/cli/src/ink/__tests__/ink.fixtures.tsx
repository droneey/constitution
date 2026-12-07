import { PassThrough, Writable } from 'node:stream';

import type { ReactElement } from 'react';

import { render as renderToInk } from 'ink';
import { render } from 'ink-testing-library';

import { createPlainTheme } from '#/__tests__/theme.fixtures';
import { ConfirmWords } from '#/ink/components/confirm';
import { ThemeContext } from '#/ink/providers/theme-provider';
import { StepStatus } from '#/text';
import type { Theme } from '#/theme';

enum Key {
  Up = '\u001B[A',
  Down = '\u001B[B',
  Enter = '\r',
  Backspace = '\u007F',
  Interrupt = '\u0003',
  CtrlA = '\u0001',
}

const englishWords = ConfirmWords.create({
  no: 'no',
  yes: 'yes',
});

const STATUS_LABELS = {
  [StepStatus.Pending]: 'waiting',
  [StepStatus.Running]: 'working',
  [StepStatus.Done]: 'finished',
  [StepStatus.Failed]: 'broken',
  [StepStatus.Warned]: 'flagged',
  [StepStatus.Skipped]: 'omitted',
} as const satisfies Readonly<Record<StepStatus, string>>;

interface Rendered {
  readonly frames: readonly string[];
  readonly lastFrame: () => string | undefined;
  readonly rerender: (tree: ReactElement) => void;
  readonly stdin: {
    readonly write: (keys: string) => void;
  };
  readonly unmount: () => void;
}

const renderWithTheme = (tree: ReactElement, theme: Theme = createPlainTheme()): Rendered => {
  const wrapInTheme = (shown: ReactElement): ReactElement => (
    <ThemeContext value={theme}>{shown}</ThemeContext>
  );

  const { frames, lastFrame, rerender, stdin, unmount } = render(wrapInTheme(tree));

  return {
    frames,
    lastFrame,
    rerender: (shown: ReactElement): void => {
      rerender(wrapInTheme(shown));
    },
    stdin,
    unmount,
  };
};

const renderFrame = (tree: ReactElement, theme?: Theme): string | undefined => {
  const { lastFrame, unmount } = renderWithTheme(tree, theme);
  const frame = lastFrame();

  unmount();

  return frame;
};

interface TerminalOutput extends Writable {
  readonly written: string[];
}

const createTerminalOutput = (): TerminalOutput => {
  const written: string[] = [];
  const output = new Writable({
    write: (chunk: Buffer, _encoding, done): void => {
      written.push(chunk.toString('utf8'));
      done();
    },
  });

  return Object.assign(output, {
    columns: 80,
    // biome-ignore lint/style/useNamingConvention: Node.js names the property
    isTTY: true,
    written,
  });
};

interface FakeKeyboard extends PassThrough {
  isRaw: boolean;
}

const createFakeKeyboard = (): FakeKeyboard => {
  const input = Object.assign(new PassThrough(), {
    isRaw: false,
    // biome-ignore lint/style/useNamingConvention: Node.js names the property
    isTTY: true,
    ref: (): void => undefined,
    unref: (): void => undefined,
  });

  return Object.assign(input, {
    setRawMode: (isRaw: boolean): FakeKeyboard => {
      input.isRaw = isRaw;

      return input;
    },
  });
};

const readScreenReaderOutput = (tree: ReactElement): string => {
  const output = createTerminalOutput();
  const app = renderToInk(<ThemeContext value={createPlainTheme()}>{tree}</ThemeContext>, {
    debug: true,
    exitOnCtrlC: false,
    isScreenReaderEnabled: true,
    patchConsole: false,
    stdin: createFakeKeyboard(),
    stdout: output,
  });

  app.unmount();

  return output.written[0] ?? '';
};

const pressKeys = async (stdin: Rendered['stdin'], keys: readonly string[]): Promise<void> => {
  for (const key of keys) {
    stdin.write(key);
    // biome-ignore lint/performance/noAwaitInLoops: a key is pressed only once the last one's work is done
    await settle();
  }
};

const FRAME_DEADLINE_MS = 2000;

interface ShownFrame {
  readonly frame: string | undefined;
  readonly shownAfterMs: number;
}

const awaitShownFrame = async (
  lastFrame: () => string | undefined,
  text: string,
  startedAt = performance.now(),
): Promise<ShownFrame> => {
  const frame = lastFrame();
  const shownAfterMs = performance.now() - startedAt;

  if (frame === text || shownAfterMs > FRAME_DEADLINE_MS) {
    return {
      frame,
      shownAfterMs,
    };
  }

  await settle();

  return awaitShownFrame(lastFrame, text, startedAt);
};

const settle = (): Promise<void> =>
  new Promise((resolve) => {
    setImmediate(resolve);
  });

export {
  awaitShownFrame,
  englishWords,
  Key,
  pressKeys,
  readScreenReaderOutput,
  renderFrame,
  renderWithTheme,
  STATUS_LABELS,
};
