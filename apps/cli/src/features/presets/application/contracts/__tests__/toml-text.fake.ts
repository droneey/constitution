import { parse, stringify, TomlError } from 'smol-toml';

import type { TomlText } from '../toml-text.port';
import { createRewritingFormat } from './rewriting-format.fixtures';

/** A TOML format that reads and writes by `smol-toml` alone, and splices by writing the file again. */
const createTomlTextFake = (): TomlText =>
  createRewritingFormat({
    isRefusal: (error) => error instanceof TomlError || error instanceof TypeError,
    read: (text) => parse(text),
    write: (plain) => `${stringify(plain)}\n`,
  });

export { createTomlTextFake };
