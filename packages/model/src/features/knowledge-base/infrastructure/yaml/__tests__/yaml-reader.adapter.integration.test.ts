import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import { runYamlReaderSuite } from '../../../application/contracts/__tests__/yaml-reader.suite';
import type { YamlRead } from '../../../domain/document/value-objects';
import { YamlReadStatus, YamlRefusal } from '../../../domain/document/value-objects';
import { buildYamlRefused } from '../../../domain/document/value-objects/__tests__/yaml-value.fixtures';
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
    readonly refused: YamlRead;
    readonly text: string;
  }>([
    {
      condition: 'it fails to parse, at its first error',
      refused: buildYamlRefused(YamlRefusal.Unparsable, {
        column: 4,
        line: 1,
      }),
      text: 'a: b: c\nd: [\n',
    },
    {
      condition: 'its aliases expand past the bound',
      refused: buildYamlRefused(YamlRefusal.TooManyNodes),
      text: writeDoublingAliases(20),
    },
    {
      condition: 'its collections nest past the bound',
      refused: buildYamlRefused(YamlRefusal.TooDeep),
      text: `${'['.repeat(102)}${']'.repeat(102)}`,
    },
    {
      condition: 'a key nests past the bound',
      refused: buildYamlRefused(YamlRefusal.TooDeep),
      text: `? ${'['.repeat(101)}${']'.repeat(101)}\n: x\n`,
    },
    {
      condition: 'its maps nest past the bound',
      refused: buildYamlRefused(YamlRefusal.TooDeep),
      text: `${'{a: '.repeat(102)}1${'}'.repeat(102)}`,
    },
  ])('should refuse a text, saying why, when $condition', ({ refused, text }) => {
    // Arrange
    const reader = createYamlReader();

    // Act
    const read = reader.read(text);

    // Assert
    expect(read).toStrictEqual(refused);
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
