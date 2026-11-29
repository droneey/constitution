import { describe, expect, it } from 'bun:test';

import { listOutsideCore } from '../regex-core.service';

describe('listOutsideCore', () => {
  it.each<{
    readonly condition: string;
    readonly outside: readonly string[];
    readonly pattern: string;
  }>([
    {
      condition: 'only escapes every engine reads',
      outside: [],
      pattern: String.raw`\bspoon\d+`,
    },
    {
      condition: 'a trailing backslash',
      outside: [],
      pattern: 'spoon\\',
    },
    {
      condition: 'the start and the end of the text, one twice',
      outside: [
        String.raw`\A`,
        String.raw`\z`,
      ],
      pattern: String.raw`\Aspoon\z\A`,
    },
    {
      condition: 'the end before a last newline',
      outside: [
        String.raw`\Z`,
      ],
      pattern: String.raw`spoon\Z`,
    },
    {
      condition: 'an escaped bracket before a group of flags',
      outside: [],
      pattern: String.raw`spoon\(?i)`,
    },
    {
      condition: 'an unclosed class that holds a group opening',
      outside: [],
      pattern: 'spoon[(?i)',
    },
    {
      condition: 'possessive bounds of many digits, and of one',
      outside: [
        '{12,34}+',
        '{2}+',
      ],
      pattern: 'a{12,34}+b{2}+',
    },
    {
      condition: 'brackets that hold group openings',
      outside: [],
      pattern: String.raw`[^](?>][\](?#]x[a-z]`,
    },
    {
      condition: 'groups every engine reads',
      outside: [],
      pattern: '(?:a)(?i:b)(?=c)(?!d)(?<=e)(?<!f)',
    },
    {
      condition: "a named group in Python's form",
      outside: [
        '(?P',
      ],
      pattern: '(?P<name>a)',
    },
    {
      condition: "a named group in .NET's quoted form",
      outside: [
        "(?'",
      ],
      pattern: "(?'name'a)",
    },
    {
      condition: "a named group in ECMAScript's form",
      outside: [
        '(?<',
      ],
      pattern: '(?<name>a)',
    },
    {
      condition: 'an atomic group, a conditional and a comment',
      outside: [
        '(?>',
        '(?(',
        '(?#',
      ],
      pattern: '(?>a)(?(1)b)(?#c)',
    },
    {
      condition: 'a flag over the rest',
      outside: [
        '(?i)',
      ],
      pattern: '(?i)spoon',
    },
    {
      condition: 'a flag over a group',
      outside: [
        '(?m-s:',
      ],
      pattern: '(?m-s:spoon)',
    },
    {
      condition: 'an unclosed flag',
      outside: [
        '(?u',
      ],
      pattern: '(?u',
    },
    {
      condition: 'a lone group opening at the end',
      outside: [
        '(?',
      ],
      pattern: 'spoon(?',
    },
    {
      condition: 'possessive quantifiers',
      outside: [
        '*+',
        '{2,3}+',
      ],
      pattern: 'a*+b{2,3}+',
    },
    {
      condition: 'bounded and plain quantifiers',
      outside: [],
      pattern: 'a{2}b{x}c+d?',
    },
  ])(
    'should find $outside outside the core when the pattern writes $condition',
    ({ outside, pattern }) => {
      // Act
      const found = listOutsideCore(pattern);

      // Assert
      expect(found).toStrictEqual(outside);
    },
  );
});
