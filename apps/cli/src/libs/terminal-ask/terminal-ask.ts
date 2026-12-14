import { createInterface } from 'node:readline/promises';

type Ask = (question: string) => Promise<string>;

interface TerminalStreams {
  readonly input: NodeJS.ReadableStream & Pick<NodeJS.ReadStream, 'isTTY'>;
  readonly output: NodeJS.WritableStream;
}

// Why: only a person at a terminal can answer, so a run whose input is a pipe or a file is never
// asked and its caller decides without an answer.
const createTerminalAsk = ({ input, output }: TerminalStreams): Ask | undefined =>
  input.isTTY
    ? async (question) => {
        const lines = createInterface({
          input,
          output,
        });

        try {
          return await lines.question(question);
        } finally {
          lines.close();
        }
      }
    : undefined;

export type { Ask };
export { createTerminalAsk };
