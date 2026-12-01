import { parse, stringify, TomlError } from 'smol-toml';

import type { TomlText } from '../toml-text.port';
import { createRewritingFormat } from './rewriting-format.fixtures';

const createTomlTextFake = (): TomlText =>
  createRewritingFormat({
    checkIsRefusal: (error) => error instanceof TomlError || error instanceof TypeError,
    read: (text) => parse(text),
    write: (plain) => `${stringify(plain)}\n`,
  });

export { createTomlTextFake };
