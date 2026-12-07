import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import { measureTomlNesting } from '../toml-nesting.utils.ts';

describe('measureTomlNesting', () => {
  it.each([
    {
      condition: 'is empty',
      levels: 0,
      text: '',
    },
    {
      condition: 'holds a plain value',
      levels: 0,
      text: 'a = 1\n',
    },
    {
      condition: 'holds a table header',
      levels: 1,
      text: '[test]\n',
    },
    {
      condition: 'holds a header of an array of tables',
      levels: 2,
      text: '[[test]]\n',
    },
    {
      condition: 'nests arrays and inline tables',
      levels: 3,
      text: 'a = [[1], {b = [2]}]\n',
    },
    {
      condition: 'closes inline tables one after another',
      levels: 2,
      text: 'a = [{}, {}, {}]\n',
    },
    {
      condition: 'closes more than it opened before it opens',
      levels: 3,
      text: ']][[[',
    },
    {
      condition: 'holds brackets in a basic string',
      levels: 0,
      text: 'a = "[[{"\n',
    },
    {
      condition: 'escapes a quote in a basic string',
      levels: 0,
      text: 'a = "\\"[["\n',
    },
    {
      condition: 'ends a literal string at a backslash and a quote',
      levels: 1,
      text: "a = '\\' [1]\n",
    },
    {
      condition: 'follows a basic string by a quote',
      levels: 0,
      text: 'a = "x"" [["\n',
    },
    {
      condition: 'holds brackets in a multi-line basic string',
      levels: 0,
      text: 'a = """[[\n]]"""\n',
    },
    {
      condition: 'escapes a quote in a multi-line basic string',
      levels: 0,
      text: 'a = """\\"""[1]"""',
    },
    {
      condition: 'follows a multi-line basic string by a bracket',
      levels: 2,
      text: 'a = ["""x"""[]]',
    },
    {
      condition: 'ends a multi-line basic string in two quotes of its own',
      levels: 1,
      text: 'a = """x"""""\nb = [1]\n',
    },
    {
      condition: 'follows a multi-line basic string by a quote past its two own',
      levels: 0,
      text: 'a = """x""""""[1]',
    },
    {
      condition: 'ends a multi-line literal string in a quote of its own',
      levels: 1,
      text: "a = '''[['''' \nb = [1]\n",
    },
    {
      condition: 'holds an unclosed string',
      levels: 0,
      text: 'a = "[[\\',
    },
    {
      condition: 'holds brackets in a comment before a line',
      levels: 1,
      text: '# [[[\na = [1]\n',
    },
    {
      condition: 'holds brackets in a comment that ends the text',
      levels: 1,
      text: 'a = [1] # [[[',
    },
  ])('should count $levels levels when the text $condition', ({ levels, text }) => {
    // Act
    const measured = measureTomlNesting(text);

    // Assert
    expect(measured).toBe(levels);
  });
});

const leaves = fc.string({
  unit: fc.constantFrom('"', "'", '[', ']', '{', '}', '#', '\\', '\n', 'a'),
});

const nestedValues = fc.tuple(fc.nat(40), leaves).map(([levels, leaf]) => ({
  levels,
  text: `a = ${'['.repeat(levels)}${JSON.stringify(leaf)}${']'.repeat(levels)}\n`,
}));

const checkCountsItsLevels = ({
  levels,
  text,
}: {
  readonly levels: number;
  readonly text: string;
}): boolean => measureTomlNesting(text) === levels;

describe('measureTomlNesting, for any nested value', () => {
  it('should count the levels of its arrays, whatever its string holds', () => {
    // Act
    const asserting = () => fc.assert(fc.property(nestedValues, checkCountsItsLevels));

    // Assert
    expect(asserting).not.toThrow();
  });
});
