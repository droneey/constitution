import { describe, expect, it } from 'bun:test';

import type { YamlRead, YamlValue } from '../../../domain/document/value-objects';
import { YamlRefusal } from '../../../domain/document/value-objects';
import type { YamlReader } from '../yaml-reader.port';

interface YamlCase {
  readonly condition: string;
  readonly read: YamlRead;
  readonly text: string;
}

interface YamlReaderSuiteInput {
  readonly name: string;
  readonly readerOf: (known: ReadonlyMap<string, YamlRead>) => YamlReader;
}

const ALIAS_CHAIN_LENGTH = 120;

const ALIAS_COUNT = 150;

const NESTING_DEPTH = 120;

const OVERLONG_TEXT_LENGTH = 1_048_577;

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
      (
        name,
      ): [
        string,
        YamlValue,
      ] => [
        name,
        1,
      ],
    ),
  ]);

const writeNesting = (depth: number): string => `${'['.repeat(depth)}${']'.repeat(depth)}`;

const yamlCases: readonly YamlCase[] = [
  {
    condition: 'an alias names an anchor',
    read: {
      isRead: true,
      value: new Map<string, YamlValue>([
        [
          'a',
          1,
        ],
        [
          'b',
          1,
        ],
      ]),
    },
    text: 'a: &x 1\nb: *x\n',
  },
  {
    condition: 'many aliases name one anchor',
    read: {
      isRead: true,
      value: readAliasList(ALIAS_COUNT),
    },
    text: writeAliasList(ALIAS_COUNT),
  },
  {
    condition: 'a node carries its own tag',
    read: {
      isRead: true,
      value: new Map<string, YamlValue>([
        [
          'pattern',
          {
            tag: 'regex',
            value: 'x+',
          },
        ],
      ]),
    },
    text: 'pattern: !regex x+\n',
  },
  {
    condition: 'a key is a number or a boolean',
    read: {
      isRead: true,
      value: new Map<string, YamlValue>([
        [
          '1',
          'x',
        ],
        [
          'true',
          'y',
        ],
      ]),
    },
    text: '1: x\ntrue: y\n',
  },
  {
    condition: 'a value is null',
    read: {
      isRead: true,
      value: new Map<string, YamlValue>([
        [
          'a',
          undefined,
        ],
      ]),
    },
    text: 'a: null\n',
  },
  {
    condition: 'a node carries a core tag',
    read: {
      isRead: true,
      value: new Map<string, YamlValue>([
        [
          'a',
          '1',
        ],
      ]),
    },
    text: 'a: !!str 1\n',
  },
  {
    condition: 'a node carries a verbatim tag that holds a mark',
    read: {
      isRead: true,
      value: new Map<string, YamlValue>([
        [
          'a',
          {
            tag: 'my!tag',
            value: 'x',
          },
        ],
      ]),
    },
    text: 'a: !<my!tag> x\n',
  },
  {
    condition: 'a key is written twice',
    read: {
      isRead: true,
      value: new Map<string, YamlValue>([
        [
          'a',
          2,
        ],
      ]),
    },
    text: 'a: 1\na: 2\n',
  },
  {
    condition: 'the text declares YAML 1.1',
    read: {
      isRead: true,
      value: new Map<string, YamlValue>([
        [
          'a',
          'yes',
        ],
      ]),
    },
    text: '%YAML 1.1\n---\na: yes\n',
  },
  {
    condition: 'a key is a list',
    read: {
      cause: YamlRefusal.KeyNotScalar,
      isRead: false,
    },
    text: '? [a]\n: x\n',
  },
  {
    condition: 'collections nest past their bound',
    read: {
      cause: YamlRefusal.TooDeep,
      isRead: false,
    },
    text: writeNesting(NESTING_DEPTH),
  },
  {
    condition: 'the text is longer than its bound',
    read: {
      cause: YamlRefusal.TooLong,
      isRead: false,
    },
    text: `a: ${'x'.repeat(OVERLONG_TEXT_LENGTH)}`,
  },
  {
    condition: 'the text is no YAML',
    read: {
      at: {
        column: 1,
        line: 2,
      },
      cause: YamlRefusal.Unparsable,
      isRead: false,
    },
    text: 'items: [\n',
  },
  {
    condition: 'an alias holds itself',
    read: {
      cause: YamlRefusal.AliasCycle,
      isRead: false,
    },
    text: 'a: &x [1, *x]\n',
  },
  {
    condition: 'aliases expand past their bound',
    read: {
      cause: YamlRefusal.TooManyNodes,
      isRead: false,
    },
    text: writeAliasChain(ALIAS_CHAIN_LENGTH),
  },
];

// Why: the fake answers these scripted rows as it is told, so they prove the adapter; the default rows of its own spec,
// an untold text refused, prove the fake.
const knownReads: ReadonlyMap<string, YamlRead> = new Map(
  yamlCases.map((each) => [
    each.text,
    each.read,
  ]),
);

const readableCases = yamlCases.filter((each) => each.read.isRead);

const unreadableCases = yamlCases.filter((each) => !each.read.isRead);

const runYamlReaderSuite = (input: YamlReaderSuiteInput): void => {
  describe(`${input.name}: the YamlReader contract`, () => {
    it.each(readableCases)('should read the text as YAML 1.2 when $condition', (each) => {
      // Arrange
      const reader = input.readerOf(knownReads);

      // Act
      const read = reader.read(each.text);

      // Assert
      expect(read).toStrictEqual(each.read);
    });

    it.each(unreadableCases)('should refuse the text, saying why, when $condition', (each) => {
      // Arrange
      const reader = input.readerOf(knownReads);

      // Act
      const read = reader.read(each.text);

      // Assert
      expect(read).toStrictEqual(each.read);
    });
  });
};

export { runYamlReaderSuite };
