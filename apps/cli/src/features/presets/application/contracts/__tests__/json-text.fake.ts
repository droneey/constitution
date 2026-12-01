import type { JsonText } from '../json-text.port';
import { createRewritingFormat } from './rewriting-format.fixtures';

const createJsonTextFake = (): JsonText =>
  createRewritingFormat({
    checkIsRefusal: (error) => error instanceof SyntaxError,
    read: (text) => Bun.JSONC.parse(text),
    write: (plain) => `${JSON.stringify(plain, undefined, 2)}\n`,
  });

export { createJsonTextFake };
