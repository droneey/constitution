import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import { runYamlReaderSuite } from '../../../application/contracts/__tests__/yaml-reader.suite';
import type { YamlRead } from '../../../domain/document/value-objects';
import { YamlReadStatus, YamlRefusal } from '../../../domain/document/value-objects';
import { createYamlReader } from '../yaml-reader.adapter';

runYamlReaderSuite({
  name: 'the yaml package adapter',
  buildReader: createYamlReader,
});

const writeDoublingAliases = (links: number): string =>
  [
    'a0: &a0 [x]',
    ...Array.from(
      {
        length: links - 1,
      },
      (_link, index) => `a${index + 1}: &a${index + 1} [*a${index}, *a${index}]`,
    ),
  ].join('\n');

// Why: each alias expands its anchor's list and every member of it,
// so `aliases` aliases of `members` members expand `aliases * (members + 1)` nodes.
const writeAliasedList = (members: number, aliases: number): string =>
  [
    `a: &a [${'x, '.repeat(members - 1)}x]`,
    ...Array.from(
      {
        length: aliases,
      },
      (_alias, index) => `b${index}: *a`,
    ),
  ].join('\n');

describe('createYamlReader', () => {
  it('should read a text it has read before as the same answer', () => {
    // Arrange
    const reader = createYamlReader();
    const first = reader.read('a: 1\n');

    // Act
    const again = reader.read('a: 1\n');

    // Assert
    expect(again).toBe(first);
  });

  it.each<{
    readonly condition: string;
    readonly read: YamlRead;
    readonly text: string;
  }>([
    {
      condition: 'when it fails to parse, at its first error',
      read: {
        at: {
          column: 4,
          line: 1,
        },
        cause: YamlRefusal.Unparsable,
        status: YamlReadStatus.Refused,
      },
      text: 'a: b: c\nd: [\n',
    },
    {
      condition: 'when its aliases expand past the bound',
      read: {
        cause: YamlRefusal.TooManyNodes,
        status: YamlReadStatus.Refused,
      },
      text: writeDoublingAliases(20),
    },
    {
      condition: 'when an alias holds itself',
      read: {
        cause: YamlRefusal.AliasCycle,
        status: YamlReadStatus.Refused,
      },
      text: 'a: &x [1, *x]\n',
    },
    {
      condition: 'when its collections nest past the bound',
      read: {
        cause: YamlRefusal.TooDeep,
        status: YamlReadStatus.Refused,
      },
      text: `${'['.repeat(102)}${']'.repeat(102)}`,
    },
    {
      condition: 'when a key nests past the bound',
      read: {
        cause: YamlRefusal.TooDeep,
        status: YamlReadStatus.Refused,
      },
      text: `? ${'['.repeat(101)}${']'.repeat(101)}\n: x\n`,
    },
    {
      condition: 'when its maps nest past the bound',
      read: {
        cause: YamlRefusal.TooDeep,
        status: YamlReadStatus.Refused,
      },
      text: `${'{a: '.repeat(102)}1${'}'.repeat(102)}`,
    },
    {
      condition: 'when a key is no scalar',
      read: {
        cause: YamlRefusal.KeyNotScalar,
        status: YamlReadStatus.Refused,
      },
      text: '? [a]\n: x\n',
    },
  ])('should refuse a text, saying why, $condition', ({ read, text }) => {
    // Arrange
    const reader = createYamlReader();

    // Act
    const refused = reader.read(text);

    // Assert
    expect(refused).toStrictEqual(read);
  });

  it.each<{
    readonly condition: string;
    readonly text: string;
  }>([
    {
      condition: 'its collections nest to the bound',
      text: `${'['.repeat(101)}${']'.repeat(101)}`,
    },
    {
      condition: 'its aliases expand to the bound',
      text: writeAliasedList(999, 100),
    },
    {
      condition: 'it holds more nodes than the bound outside any alias',
      text: `a: [${'0, '.repeat(100_000)}0]`,
    },
    {
      condition: 'it is as long as the bound',
      text: `a: ${'x'.repeat(1_048_573)}`,
    },
  ])('should read a text when $condition', ({ text }) => {
    // Arrange
    const reader = createYamlReader();

    // Act
    const read = reader.read(text);

    // Assert
    expect(read.status).toBe(YamlReadStatus.Read);
  });
});

const yamlRefusals: ReadonlySet<string> = new Set(Object.values(YamlRefusal));

const yamlTexts = fc.string({
  maxLength: 24,
  unit: fc.constantFrom(...'a0: -[]{}&*!#\'"?|>,~\n'),
});

const checkReadsOrRefuses = (text: string): boolean => {
  const read = createYamlReader().read(text);

  return read.status === YamlReadStatus.Read || yamlRefusals.has(read.cause);
};

describe('createYamlReader, for any text', () => {
  it('should read a tree or refuse with a declared cause', () => {
    // Act
    const asserting = () => fc.assert(fc.property(yamlTexts, checkReadsOrRefuses));

    // Assert
    expect(asserting).not.toThrow();
  });
});
