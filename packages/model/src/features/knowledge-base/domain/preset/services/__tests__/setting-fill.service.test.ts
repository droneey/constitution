import { describe, expect, it } from 'bun:test';

import { mapOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlValue } from '../../../document/value-objects';
import { writeVariable } from '../../../document/value-objects';
import type { Value } from '../../../parameter/value-objects';
import { ValueKind } from '../../../parameter/value-objects';
import { PRESETS_FOLDER, PresetTag, SpliceForm } from '../../value-objects';
import {
  markerOf,
  parameterOf,
  regexOf,
  taggedOf,
} from '../../value-objects/__tests__/preset-settings.fixtures';
import type { SettingFill } from '../setting-fill.service';
import { fillSetting, fillText } from '../setting-fill.service';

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
      `${parameterOf('unset')}/**`,
    ],
  ],
]);

const fill: SettingFill = {
  findValue: (parameter) => values.get(parameter),
  members: [
    'lib',
    'svc/inner',
  ],
  programPath: 'vendor/program',
  // Why: a place that holds a `!` cannot be negated or used as keys (MODEL, Presets, Writing a join).
  splice: (concept, form) =>
    concept === 'code' && form !== SpliceForm.Plain ? undefined : globs.get(concept),
  translate: (place) => (place === markerOf('code') ? '^code' : undefined),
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
      raw: parameterOf('max'),
    },
    {
      condition: 'when a whole value reads a list',
      filled: [
        [
          'foo',
          'bar',
        ],
      ],
      raw: parameterOf('words'),
    },
    {
      condition: 'when a whole value reads a parameter with no value in force',
      filled: [],
      raw: parameterOf('unset'),
    },
    {
      condition: 'when a longer text reads a number and generator values',
      filled: [
        `at most 2 in ${PRESETS_FOLDER} by vendor/program`,
      ],
      raw: `at most ${parameterOf('max')} in ${writeVariable('constitution.presets')} by ${writeVariable('constitution.path')}`,
    },
    {
      condition: 'when a longer text reads a list',
      filled: [
        '^(?:(?:foo|bar))$',
      ],
      raw: `^(?:${parameterOf('words')})$`,
    },
    {
      condition: "when a whole value reads a concept's place",
      filled: [
        [
          '**/*.ts',
          '!**/*.test.ts',
        ],
      ],
      raw: markerOf('code'),
    },
    {
      condition: 'when a whole value reads a place no list writes exactly',
      filled: [],
      raw: `!${markerOf('code')}`,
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
          '/svc/inner/**',
          '!**/*.test.ts',
          '!**/test_*.py',
          2,
          'src',
          true,
        ],
      ],
      raw: [
        'todo',
        parameterOf('words'),
        `/${writeVariable('unit.members')}/**`,
        `!${markerOf('test')}`,
        `!${markerOf('code')}`,
        parameterOf('unset'),
        parameterOf('max'),
        parameterOf('folder'),
        true,
      ],
    },
    {
      condition:
        'when a list item reads a place one of whose globs reads a parameter with no value in force',
      filled: [
        [],
      ],
      raw: [
        markerOf('unset'),
      ],
    },
    {
      condition: 'when a key reads a place, and a value is left out',
      filled: [
        mapOf({
          '**/*.test.ts': mapOf({
            relaxed: true,
          }),
          '**/test_*.py': mapOf({
            relaxed: true,
          }),
        }),
      ],
      raw: mapOf({
        [markerOf('test')]: mapOf({
          relaxed: true,
        }),
        [markerOf('code')]: true,
        unset: parameterOf('unset'),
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
        regexOf(markerOf('code')),
        regexOf(markerOf('test')),
      ],
    },
    {
      condition: 'when a leaf is written only where the project lacks it',
      filled: [
        taggedOf(PresetTag.Default, 2),
      ],
      raw: taggedOf(PresetTag.Default, parameterOf('max')),
    },
  ])('should fill a setting for its unit $condition', ({ filled, raw }) => {
    // Act
    const written = fillSetting(raw, fill);

    // Assert
    expect(written).toStrictEqual(filled);
  });
});

describe('fillText', () => {
  it.each<{
    readonly condition: string;
    readonly filled: string | undefined;
    readonly text: string;
  }>([
    {
      condition: 'when it reads a text parameter',
      filled: 'src/reset.d.ts',
      text: `${parameterOf('folder')}/reset.d.ts`,
    },
    {
      condition: 'when it reads a parameter with no value in force',
      filled: undefined,
      text: `${parameterOf('unset')}/reset.d.ts`,
    },
  ])('should fill a text for its unit $condition', ({ filled, text }) => {
    // Act
    const written = fillText(text, fill);

    // Assert
    expect(written).toBe(filled);
  });
});
