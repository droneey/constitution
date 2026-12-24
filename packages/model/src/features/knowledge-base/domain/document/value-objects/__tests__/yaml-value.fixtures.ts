import fc from 'fast-check';
import { isMap, isNode, isScalar, isSeq, parseDocument } from 'yaml';

import { requireDefined } from '../../../shared/utils';
import type { YamlMap, YamlPosition, YamlRead, YamlRefusal } from '../yaml-value.value-object';
import { YamlReadStatus, YamlValue } from '../yaml-value.value-object';

const buildNode = (node: unknown): YamlValue => {
  if (isMap(node)) {
    return new Map(
      node.items.map((pair) => [
        String(pair.key),
        readNode(pair.value),
      ]),
    );
  }

  if (isSeq(node)) {
    return node.items.map(readNode);
  }

  return isScalar<YamlValue>(node) ? (node.value ?? undefined) : undefined;
};

function readNode(node: unknown): YamlValue {
  const built = buildNode(node);

  return isNode(node) && node.tag?.startsWith('!') === true
    ? {
        tag: node.tag.slice(1),
        value: built,
      }
    : built;
}

// Why: a book is written in YAML, so a spec writes a value of it as a book does.
const readYaml = (text: string): YamlValue => {
  const document = parseDocument(text);
  const [error] = document.errors;

  if (error !== undefined) {
    throw error;
  }

  return readNode(document.contents);
};

const readYamlMap = (text: string): YamlMap =>
  requireDefined(YamlValue.readAsMap(readYaml(text)), 'the text of a map holds no map');

const buildYamlRead = (node: YamlValue): YamlRead => ({
  status: YamlReadStatus.Read,
  value: node,
});

const buildYamlRefused = (cause: YamlRefusal, at?: YamlPosition): YamlRead => ({
  cause,
  status: YamlReadStatus.Refused,
  ...(at === undefined
    ? {}
    : {
        at,
      }),
});

const WORD_ALPHABET = 'abc-_/.!$@*: 0{}';

const DEEPEST = 3;

const MOST_ITEMS = 3;

const words = fc.string({
  maxLength: 8,
  unit: fc.constantFrom(...WORD_ALPHABET),
});

const scalars: fc.Arbitrary<YamlValue> = fc.oneof(
  words,
  fc.integer({
    max: 99,
    min: -100,
  }),
  fc.boolean(),
  fc.constant(undefined),
);

const { yamlValue: yamlValues } = fc.letrec<{
  yamlValue: YamlValue;
}>((tie) => ({
  yamlValue: fc.oneof(
    {
      maxDepth: DEEPEST,
    },
    scalars,
    fc.array(tie('yamlValue'), {
      maxLength: MOST_ITEMS,
    }),
    fc
      .array(fc.tuple(words, tie('yamlValue')), {
        maxLength: MOST_ITEMS,
      })
      .map((entries) => new Map(entries)),
    fc.record({
      tag: fc.constantFrom('regex', 'json', 'x'),
      value: tie('yamlValue'),
    }),
  ),
}));

// Why: a record's reading looks its fields up by name,
// so a map keyed by its shape's fields reaches past the shape check
// where a map of drawn keys never would.
const buildRecords = (fields: readonly string[]): fc.Arbitrary<YamlValue> =>
  fc.tuple(...fields.map(() => yamlValues)).map(
    (values) =>
      new Map(
        fields.map((field, index) => [
          field,
          values[index],
        ]),
      ),
  );

export { buildRecords, buildYamlRead, buildYamlRefused, readYaml, readYamlMap, yamlValues };
