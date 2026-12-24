import { describe, expect, it } from 'bun:test';

import type { YamlRead, YamlValue } from '../../../domain/document/value-objects';
import { YamlReadStatus, YamlRefusal } from '../../../domain/document/value-objects';
import {
  buildYamlRead,
  buildYamlRefused,
} from '../../../domain/document/value-objects/__tests__/yaml-value.fixtures';
import type { YamlReader } from '../yaml-reader.port';

interface YamlCase {
  readonly condition: string;
  readonly read: YamlRead;
  readonly text: string;
}

interface YamlReaderSuiteInput {
  readonly buildReader: (known: ReadonlyMap<string, YamlRead>) => YamlReader;
  readonly name: string;
}

const CHAINED_ALIASES = 120;

const ALIAS_COUNT = 150;

const NESTING_LEVELS = 120;

const OVERLONG_TEXT_UTF16_UNITS = 1_048_577;

const writeAliasChain = (length: number): string =>
  [
    'a0: &a0 [x]',
    ...Array.from(
      {
        length,
      },
      (_link, index) => `a${index + 1}: &a${index + 1} [*a${index}, *a${index}]`,
    ),
  ].join('\n');

const listAliasNames = (count: number): readonly string[] =>
  Array.from(
    {
      length: count,
    },
    (_alias, index) => `b${index}`,
  );

const writeAliasList = (count: number): string =>
  [
    'a: &a 1',
    ...listAliasNames(count).map((name) => `${name}: *a`),
  ].join('\n');

const readAliasList = (count: number): YamlValue =>
  new Map<string, YamlValue>([
    [
      'a',
      1,
    ],
    ...listAliasNames(count).map(
      (name) =>
        [
          name,
          1,
        ] as const,
    ),
  ]);

const writeNesting = (depth: number): string => `${'['.repeat(depth)}${']'.repeat(depth)}`;

const buildReadMap = (entries: Readonly<Record<string, YamlValue>>): YamlRead =>
  buildYamlRead(new Map(Object.entries(entries)));

const yamlCases: readonly YamlCase[] = [
  {
    condition: 'an alias names an anchor',
    read: buildReadMap({
      a: 1,
      b: 1,
    }),
    text: 'a: &x 1\nb: *x\n',
  },
  {
    condition: 'many aliases name one anchor',
    read: buildYamlRead(readAliasList(ALIAS_COUNT)),
    text: writeAliasList(ALIAS_COUNT),
  },
  {
    condition: 'a node carries its own tag',
    read: buildReadMap({
      pattern: {
        tag: 'regex',
        value: 'x+',
      },
    }),
    text: 'pattern: !regex x+\n',
  },
  {
    condition: 'a key is a number or a boolean',
    read: buildReadMap({
      1: 'x',
      true: 'y',
    }),
    text: '1: x\ntrue: y\n',
  },
  {
    condition: 'a value is null',
    read: buildReadMap({
      a: undefined,
    }),
    text: 'a: null\n',
  },
  {
    condition: 'a node carries a core tag',
    read: buildReadMap({
      a: '1',
    }),
    text: 'a: !!str 1\n',
  },
  {
    condition: 'a node carries a verbatim tag that holds a mark',
    read: buildReadMap({
      a: {
        tag: 'my!tag',
        value: 'x',
      },
    }),
    text: 'a: !<my!tag> x\n',
  },
  {
    condition: 'a key is written twice',
    read: buildReadMap({
      a: 2,
    }),
    text: 'a: 1\na: 2\n',
  },
  {
    condition: 'the text declares YAML 1.1',
    read: buildReadMap({
      a: 'yes',
    }),
    text: '%YAML 1.1\n---\na: yes\n',
  },
  {
    condition: 'a key is a list',
    read: buildYamlRefused(YamlRefusal.KeyNotScalar),
    text: '? [a]\n: x\n',
  },
  {
    condition: 'collections nest past their bound',
    read: buildYamlRefused(YamlRefusal.TooDeep),
    text: writeNesting(NESTING_LEVELS),
  },
  {
    condition: 'the text is longer than its bound',
    read: buildYamlRefused(YamlRefusal.TooLong),
    text: `a: ${'x'.repeat(OVERLONG_TEXT_UTF16_UNITS)}`,
  },
  {
    condition: 'the text is no YAML',
    read: buildYamlRefused(YamlRefusal.Unparsable, {
      column: 1,
      line: 2,
    }),
    text: 'items: [\n',
  },
  {
    condition: 'an alias holds itself',
    read: buildYamlRefused(YamlRefusal.AliasCycle),
    text: 'a: &x [1, *x]\n',
  },
  {
    condition: 'aliases expand past their bound',
    read: buildYamlRefused(YamlRefusal.TooManyNodes),
    text: writeAliasChain(CHAINED_ALIASES),
  },
];

// Why: the fake answers these scripted rows as it is told, so they prove the adapter;
// the default rows of its own spec, an untold text refused, prove the fake.
const knownReads: ReadonlyMap<string, YamlRead> = new Map(
  yamlCases.map((each) => [
    each.text,
    each.read,
  ]),
);

const readableCases = yamlCases.filter((each) => each.read.status === YamlReadStatus.Read);

const unreadableCases = yamlCases.filter((each) => each.read.status === YamlReadStatus.Refused);

const runYamlReaderSuite = (input: YamlReaderSuiteInput): void => {
  describe(`${input.name}: the YamlReader contract`, () => {
    it.each(readableCases)('should read the text as YAML 1.2 when $condition', (each) => {
      // Arrange
      const reader = input.buildReader(knownReads);

      // Act
      const read = reader.read(each.text);

      // Assert
      expect(read).toStrictEqual(each.read);
    });

    it.each(unreadableCases)('should refuse the text, saying why, when $condition', (each) => {
      // Arrange
      const reader = input.buildReader(knownReads);

      // Act
      const read = reader.read(each.text);

      // Assert
      expect(read).toStrictEqual(each.read);
    });
  });
};

export { runYamlReaderSuite };
