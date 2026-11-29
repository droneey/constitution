import type { JsonText } from '../json-text.port';
import { createRewritingFormat } from './rewriting-format.fixtures';

/** A JSON format that reads by the platform's `JSONC`, comments and trailing commas read, writes by its `JSON`, and splices
 * by writing the file again. */
const createJsonTextFake = (): JsonText =>
  createRewritingFormat({
    isRefusal: (error) => error instanceof SyntaxError,
    read: (text) => Bun.JSONC.parse(text),
    write: (plain) => `${JSON.stringify(plain, undefined, 2)}\n`,
  });

export { createJsonTextFake };
