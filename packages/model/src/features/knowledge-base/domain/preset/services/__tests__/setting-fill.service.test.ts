import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '../../../document/value-objects';
import { readYaml } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import type { Value } from '../../../parameter/value-objects';
import { ValueKind } from '../../../parameter/value-objects';
import { PRESETS_FOLDER, SpliceForm } from '../../value-objects';
import type { SettingFill } from '../setting-fill.service';
import { fillSetting, fillSettingText } from '../setting-fill.service';

const values: ReadonlyMap<string, Value> = new Map(
  Object.entries<Value>({
    dotted: {
      items: [
        'a.b',
        '$&',
      ],
      kind: ValueKind.List,
    },
    folder: {
      kind: ValueKind.Text,
      text: 'src',
    },
    max: {
      kind: ValueKind.Number,
      number: 2,
    },
    none: {
      items: [],
      kind: ValueKind.List,
    },
    words: {
      items: [
        'foo',
        'bar',
      ],
      kind: ValueKind.List,
    },
  }),
);

const globs: ReadonlyMap<string, readonly string[]> = new Map(
  Object.entries({
    code: [
      '**/*.ts',
      '!**/*.test.ts',
    ],
    test: [
      '**/*.test.ts',
      '**/test_*.py',
    ],
    unset: [
      'lib/**',
      `\${parameter.unset}/**`,
    ],
  }),
);

const fill: SettingFill = {
  exclude: [
    'vendor/**',
    'fixtures/*.gen',
  ],
  findValue: (parameter) => values.get(parameter),
  members: [
    'lib',
    'svc/inner',
  ],
  programPath: 'vendor/program',
  // Why: a place that holds a `!` cannot be negated or used as keys; a part is its
  // globs of one sign, and test's exclude part stands for one with no form.
  splice: (concept, form) => {
    const place = globs.get(concept) ?? [];

    if (form === SpliceForm.Include) {
      return place.filter((glob) => !glob.startsWith('!'));
    }

    if (form === SpliceForm.Exclude) {
      return concept === 'test'
        ? undefined
        : place.filter((glob) => glob.startsWith('!')).map((glob) => glob.slice(1));
    }

    return concept === 'code' && form !== SpliceForm.Plain ? undefined : globs.get(concept);
  },
  translate: (place) => (place === `\${marker.code}` ? '^code' : undefined),
};

describe('fillSetting', () => {
  it.each<{
    readonly condition: string;
    readonly filled: YamlValue;
    readonly text: string;
  }>([
    {
      condition: 'when a whole value reads a number',
      filled: readYaml('[2]'),
      text: `\${parameter.max}`,
    },
    {
      condition: 'when a whole value reads a list',
      filled: readYaml('[[foo, bar]]'),
      text: `\${parameter.words}`,
    },
    {
      condition: 'when a whole value reads a parameter with no value in force',
      filled: [],
      text: `\${parameter.unset}`,
    },
    {
      condition: 'when a longer text reads a number and generator values',
      filled: [
        `at most 2 in ${PRESETS_FOLDER} by vendor/program`,
      ],
      text: `at most \${parameter.max} in \${constitution.presets} by \${constitution.path}`,
    },
    {
      condition: 'when a longer text reads a list',
      filled: [
        '^(?:(?:foo|bar))$',
      ],
      text: `^(?:\${parameter.words})$`,
    },
    {
      condition: 'when a longer text reads an empty list, matching nothing',
      filled: [
        String.raw`^(?:[^\s\S])$`,
      ],
      text: `^\${parameter.none}$`,
    },
    {
      condition:
        'when list items read lists inside a longer text, one item for each pair of values, and none for an empty list',
      filled: readYaml(`
        - - "** -> foo in a.b"
          - "** -> foo in $&"
          - "** -> bar in a.b"
          - "** -> bar in $&"
          - at most 2
      `),
      text: `
        - "** -> \${parameter.words} in \${parameter.dotted}"
        - "** -> \${parameter.none}"
        - at most \${parameter.max}
        - "** -> \${parameter.unset}"
      `,
    },
    {
      condition:
        'when `!regex` reads a text with lists, each one alternation of escaped values, an empty one matching nothing',
      filled: [
        [
          String.raw`^(?:foo|bar)/(?:a\.b|\$&)$`,
          String.raw`^(?:[^\s\S])$`,
        ],
      ],
      text: `
        - !regex ^\${parameter.words}/\${parameter.dotted}$
        - !regex ^\${parameter.none}$
        - !regex ^\${parameter.unset}$
      `,
    },
    {
      condition: "when a whole value reads a concept's place",
      filled: readYaml('[["**/*.ts", "!**/*.test.ts"]]'),
      text: `\${marker.code}`,
    },
    {
      condition: 'when a whole value reads a place no list writes exactly',
      filled: [],
      text: `"!\${marker.code}"`,
    },
    {
      condition:
        'when list items read a list, the members, a place, a negated place and an unset parameter',
      filled: readYaml(`
        - - todo
          - foo
          - bar
          - /lib/**
          - /svc/inner/**
          - "!**/*.test.ts"
          - "!**/test_*.py"
          - 2
          - src
          - true
      `),
      text: `
        - todo
        - \${parameter.words}
        - /\${unit.members}/**
        - "!\${marker.test}"
        - "!\${marker.code}"
        - \${parameter.unset}
        - \${parameter.max}
        - \${parameter.folder}
        - true
      `,
    },
    {
      condition:
        "when list items read the unit's exclude, plain and with the item's text around it",
      filled: readYaml('[["!vendor/**", "!fixtures/*.gen", vendor/**, fixtures/*.gen]]'),
      text: `["!\${unit.exclude}", "\${unit.exclude}"]`,
    },
    {
      condition:
        'when a list item reads a place one of whose globs reads a parameter with no value in force',
      filled: readYaml('[[]]'),
      text: `["\${marker.unset}"]`,
    },
    {
      condition:
        'when list items read the parts of places, one with no form and one reading an unset parameter',
      filled: readYaml('[["**/*.ts", src/**, "**/*.test.ts"]]'),
      text: `
        - \${marker.code.include}
        - \${parameter.folder}/**
        - \${marker.code.exclude}
        - \${marker.test.exclude}
        - \${marker.unset.include}
      `,
    },
    {
      condition: 'when a key reads a place, and a value is left out',
      filled: readYaml(
        '[{ "**/*.test.ts": { relaxed: true }, "**/test_*.py": { relaxed: true } }]',
      ),
      text: `
        \${marker.test}: { relaxed: true }
        \${marker.code}: true
        unset: \${parameter.unset}
      `,
    },
    {
      condition: 'when `!regex` reads a place it translates and one it does not',
      filled: readYaml('[[^code]]'),
      text: `[!regex "\${marker.code}", !regex "\${marker.test}"]`,
    },
    {
      condition:
        "when `!regex` reads the unit's exclude, one regex for each glob, as a place's glob translates",
      filled: [
        [
          '^vendor/.*?(?:/|$)',
          String.raw`^fixtures/[^/]*\.gen(?:/|$)`,
        ],
      ],
      text: `[!regex "\${unit.exclude}"]`,
    },
  ])('should fill a setting for its unit $condition', ({ filled, text }) => {
    // Act
    const written = fillSetting(readYaml(text), fill);

    // Assert
    expect<YamlValue>(written).toStrictEqual(filled);
  });

  it("should give no item for the unit's exclude when it is empty, and keep the list", () => {
    // Act
    const written = fillSetting(readYaml(`[todo, "!\${unit.exclude}"]`), {
      ...fill,
      exclude: [],
    });

    // Assert
    expect<YamlValue>(written).toStrictEqual(readYaml('[[todo]]'));
  });
});

describe('fillSettingText', () => {
  it.each<{
    readonly condition: string;
    readonly filled: string | undefined;
    readonly text: string;
  }>([
    {
      condition: 'when it reads a text parameter',
      filled: 'src/reset.d.ts',
      text: `\${parameter.folder}/reset.d.ts`,
    },
    {
      condition: 'when it reads a parameter with no value in force',
      filled: undefined,
      text: `\${parameter.unset}/reset.d.ts`,
    },
  ])('should fill a text for its unit $condition', ({ filled, text }) => {
    // Act
    const written = fillSettingText(text, fill);

    // Assert
    expect(written).toBe(filled);
  });
});
