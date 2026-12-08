import { describe, expect, it } from 'bun:test';

import { buildMap } from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlValue } from '../../../document/value-objects';
import { writeVariable } from '../../../document/value-objects';
import type { Value } from '../../../parameter/value-objects';
import { ValueKind } from '../../../parameter/value-objects';
import { PRESETS_FOLDER, SpliceForm } from '../../value-objects';
import {
  buildMarker,
  buildParameter,
  buildRegex,
} from '../../value-objects/__tests__/preset-settings.fixtures';
import type { SettingFill } from '../setting-fill.service';
import { fillSetting, fillSettingText } from '../setting-fill.service';

const values: ReadonlyMap<string, Value> = new Map<string, Value>([
  [
    'max',
    {
      kind: ValueKind.Number,
      number: 2,
    },
  ],
  [
    'words',
    {
      items: [
        'foo',
        'bar',
      ],
      kind: ValueKind.List,
    },
  ],
  [
    'folder',
    {
      kind: ValueKind.Text,
      text: 'src',
    },
  ],
  [
    'none',
    {
      items: [],
      kind: ValueKind.List,
    },
  ],
  [
    'dotted',
    {
      items: [
        'a.b',
        '$&',
      ],
      kind: ValueKind.List,
    },
  ],
]);

const globs: ReadonlyMap<string, readonly string[]> = new Map([
  [
    'code',
    [
      '**/*.ts',
      '!**/*.test.ts',
    ],
  ],
  [
    'test',
    [
      '**/*.test.ts',
      '**/test_*.py',
    ],
  ],
  [
    'unset',
    [
      'lib/**',
      `${buildParameter('unset')}/**`,
    ],
  ],
]);

const fill: SettingFill = {
  exclude: [
    'vendor/**',
    'fixtures/*.gen',
  ],
  findValue: (parameter) => values.get(parameter),
  members: [
    'lib',
    'svc/@inner',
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
  translate: (place) => (place === buildMarker('code') ? '^code' : undefined),
};

describe('fillSetting', () => {
  it.each<{
    readonly condition: string;
    readonly filled: readonly YamlValue[];
    readonly raw: YamlValue;
  }>([
    {
      condition: 'when a whole value reads a number',
      filled: [
        2,
      ],
      raw: buildParameter('max'),
    },
    {
      condition: 'when a whole value reads a list',
      filled: [
        [
          'foo',
          'bar',
        ],
      ],
      raw: buildParameter('words'),
    },
    {
      condition: 'when a whole value reads a parameter with no value in force',
      filled: [],
      raw: buildParameter('unset'),
    },
    {
      condition: 'when a longer text reads a number and generator values',
      filled: [
        `at most 2 in ${PRESETS_FOLDER} by vendor/program`,
      ],
      raw: `at most ${buildParameter('max')} in ${writeVariable('constitution.presets')} by ${writeVariable('constitution.path')}`,
    },
    {
      condition: 'when a longer text reads a list',
      filled: [
        '^(?:(?:foo|bar))$',
      ],
      raw: `^(?:${buildParameter('words')})$`,
    },
    {
      condition: 'when a longer text reads an empty list, matching nothing',
      filled: [
        String.raw`^(?:[^\s\S])$`,
      ],
      raw: `^${buildParameter('none')}$`,
    },
    {
      condition:
        'when list items read lists inside a longer text, one item for each pair of values, and none for an empty list',
      filled: [
        [
          '** -> foo in a.b',
          '** -> foo in $&',
          '** -> bar in a.b',
          '** -> bar in $&',
          'at most 2',
        ],
      ],
      raw: [
        `** -> ${buildParameter('words')} in ${buildParameter('dotted')}`,
        `** -> ${buildParameter('none')}`,
        `at most ${buildParameter('max')}`,
        `** -> ${buildParameter('unset')}`,
      ],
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
      raw: [
        buildRegex(`^${buildParameter('words')}/${buildParameter('dotted')}$`),
        buildRegex(`^${buildParameter('none')}$`),
        buildRegex(`^${buildParameter('unset')}$`),
      ],
    },
    {
      condition: "when a whole value reads a concept's place",
      filled: [
        [
          '**/*.ts',
          '!**/*.test.ts',
        ],
      ],
      raw: buildMarker('code'),
    },
    {
      condition: 'when a whole value reads a place no list writes exactly',
      filled: [],
      raw: `!${buildMarker('code')}`,
    },
    {
      condition:
        'when list items read a list, the members, a place, a negated place and an unset parameter',
      filled: [
        [
          'todo',
          'foo',
          'bar',
          '/lib/**',
          '/svc/@inner/**',
          '!**/*.test.ts',
          '!**/test_*.py',
          2,
          'src',
          true,
        ],
      ],
      raw: [
        'todo',
        buildParameter('words'),
        `/${writeVariable('unit.members')}/**`,
        `!${buildMarker('test')}`,
        `!${buildMarker('code')}`,
        buildParameter('unset'),
        buildParameter('max'),
        buildParameter('folder'),
        true,
      ],
    },
    {
      condition: "when a list item reads each member's folder and its name",
      filled: [
        [
          'name=lib,path=lib/node_modules',
          'name=svc-inner,path=svc/@inner/node_modules',
          'only=lib',
          'only=svc-inner',
        ],
      ],
      raw: [
        `name=${writeVariable('unit.members.name')},path=${writeVariable('unit.members')}/node_modules`,
        `only=${writeVariable('unit.members.name')}`,
      ],
    },
    {
      condition:
        "when list items read the unit's exclude, plain and with the item's text around it",
      filled: [
        [
          '!vendor/**',
          '!fixtures/*.gen',
          'vendor/**',
          'fixtures/*.gen',
        ],
      ],
      raw: [
        `!${writeVariable('unit.exclude')}`,
        writeVariable('unit.exclude'),
      ],
    },
    {
      condition:
        'when a list item reads a place one of whose globs reads a parameter with no value in force',
      filled: [
        [],
      ],
      raw: [
        buildMarker('unset'),
      ],
    },
    {
      condition:
        'when list items read the parts of places, one with no form and one reading an unset parameter',
      filled: [
        [
          '**/*.ts',
          'src/**',
          '**/*.test.ts',
        ],
      ],
      raw: [
        buildMarker('code.include'),
        `${buildParameter('folder')}/**`,
        buildMarker('code.exclude'),
        buildMarker('test.exclude'),
        buildMarker('unset.include'),
      ],
    },
    {
      condition: 'when a key reads a place, and a value is left out',
      filled: [
        buildMap({
          '**/*.test.ts': buildMap({
            relaxed: true,
          }),
          '**/test_*.py': buildMap({
            relaxed: true,
          }),
        }),
      ],
      raw: buildMap({
        [buildMarker('test')]: buildMap({
          relaxed: true,
        }),
        [buildMarker('code')]: true,
        unset: buildParameter('unset'),
      }),
    },
    {
      condition: 'when `!regex` reads a place it translates and one it does not',
      filled: [
        [
          '^code',
        ],
      ],
      raw: [
        buildRegex(buildMarker('code')),
        buildRegex(buildMarker('test')),
      ],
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
      raw: [
        buildRegex(writeVariable('unit.exclude')),
      ],
    },
  ])('should fill a setting for its unit $condition', ({ filled, raw }) => {
    // Act
    const written = fillSetting(raw, fill);

    // Assert
    expect(written).toStrictEqual(filled);
  });

  it("should give no item for the unit's exclude when it is empty, and keep the list", () => {
    // Act
    const written = fillSetting(
      [
        'todo',
        `!${writeVariable('unit.exclude')}`,
      ],
      {
        ...fill,
        exclude: [],
      },
    );

    // Assert
    expect(written).toStrictEqual([
      [
        'todo',
      ],
    ]);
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
      text: `${buildParameter('folder')}/reset.d.ts`,
    },
    {
      condition: 'when it reads a parameter with no value in force',
      filled: undefined,
      text: `${buildParameter('unset')}/reset.d.ts`,
    },
  ])('should fill a text for its unit $condition', ({ filled, text }) => {
    // Act
    const written = fillSettingText(text, fill);

    // Assert
    expect(written).toBe(filled);
  });
});
