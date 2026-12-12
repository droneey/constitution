import fc from 'fast-check';

import type { YamlValue } from '../yaml-value.value-object';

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

export { buildRecords, yamlValues };
