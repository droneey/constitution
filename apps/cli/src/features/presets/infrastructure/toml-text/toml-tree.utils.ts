import type { YamlValue } from '@droneey/constitution-model';
import type { AST } from 'toml-eslint-parser';
import { getStaticTOMLValue } from 'toml-eslint-parser';

type TomlValue = ReturnType<typeof getStaticTOMLValue>;

// Why: a tree holds no date, so TOML's becomes the text of its moment.
const convertValue = (held: TomlValue): YamlValue => {
  if (Array.isArray(held)) {
    return held.map(convertValue);
  }

  if (held instanceof Date) {
    return held.toISOString();
  }

  return typeof held === 'object'
    ? new Map(
        Object.entries(held).map(([key, child]) => [
          key,
          convertValue(child),
        ]),
      )
    : held;
};

const readTomlTree = (program: AST.TOMLProgram): YamlValue =>
  convertValue(getStaticTOMLValue(program));

export { readTomlTree };
