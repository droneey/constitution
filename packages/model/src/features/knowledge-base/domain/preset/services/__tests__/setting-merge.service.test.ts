import { describe, expect, it } from 'bun:test';

import { buildMap } from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlValue } from '../../../document/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { createFinding, FindingCode, LawFamily } from '../../../finding/value-objects';
import { buildTagged } from '../../value-objects/__tests__/preset-settings.fixtures';
import type { SettingWrite } from '../setting-merge.service';
import { decideSettingWrites, mergeSettingWrites } from '../setting-merge.service';

const KEY = 'tool.json';

const plain = new Set([
  'core',
  'tool',
]);

const typed = new Set([
  'core',
  'tool',
  'typescript',
]);

const buildEntryWrite = (
  rule: string,
  conditions: ReadonlySet<string>,
  written: YamlValue,
): SettingWrite => ({
  conditions,
  file: `tool/presets/tool.yaml#${rule}`,
  key: KEY,
  rule,
  selector: undefined,
  value: written,
});

const buildBaseWrite = (
  file: string,
  conditions: ReadonlySet<string>,
  written: YamlValue,
): SettingWrite => ({
  conditions,
  file,
  key: KEY,
  rule: undefined,
  selector: undefined,
  value: written,
});

const buildKeyedItem = (field: string, member: YamlValue): YamlValue =>
  buildTagged(
    'keyed-item',
    buildMap({
      field,
      item: member,
    }),
  );

const buildLeafClash = (detail: readonly string[], subject: string): Finding =>
  createFinding(LawFamily.PresetEntries, FindingCode.LeafClash, {
    detail,
    subject,
  });

describe('mergeSettingWrites', () => {
  it.each<{
    readonly condition: string;
    readonly findings: readonly Finding[];
    readonly values: readonly YamlValue[];
    readonly writes: readonly SettingWrite[];
  }>([
    {
      condition: "when maps merge by key at their first writer's place and lists form a union",
      findings: [],
      values: [
        buildMap({
          rules: buildMap({
            names: [
              'todo',
              'foo',
            ],
            recommended: true,
          }),
          workspaces: buildMap({
            mode: 'isolated',
          }),
        }),
      ],
      writes: [
        buildBaseWrite(
          'tool/presets/tool.yaml',
          plain,
          buildMap({
            rules: buildMap({
              names: [
                'todo',
              ],
              recommended: true,
            }),
          }),
        ),
        buildEntryWrite(
          'r-a',
          plain,
          buildMap({
            workspaces: buildMap({
              mode: 'isolated',
            }),
          }),
        ),
        buildEntryWrite(
          'r-b',
          plain,
          buildMap({
            rules: buildMap({
              names: [
                'foo',
                'todo',
              ],
            }),
          }),
        ),
      ],
    },
    {
      condition: 'when one entry writes a list alone and its repeats stay as written',
      findings: [],
      values: [
        buildMap({
          groups: [
            'a',
            ':BLANK_LINE:',
            'b',
            ':BLANK_LINE:',
            'a',
          ],
        }),
      ],
      writes: [
        buildEntryWrite(
          'r-a',
          plain,
          buildMap({
            groups: [
              'a',
              ':BLANK_LINE:',
              'b',
              ':BLANK_LINE:',
              'a',
            ],
          }),
        ),
      ],
    },
    {
      condition: 'when two entries write a list and one of them repeats an item',
      findings: [
        buildLeafClash(
          [
            'r-b',
            `${KEY}:groups`,
            'tool/presets/tool.yaml#r-a',
          ],
          'r-a',
        ),
      ],
      values: [
        buildMap({}),
      ],
      writes: [
        buildEntryWrite(
          'r-a',
          plain,
          buildMap({
            groups: [
              'x',
              'y',
            ],
          }),
        ),
        buildEntryWrite(
          'r-b',
          typed,
          buildMap({
            groups: [
              'y',
              'x',
              'x',
            ],
          }),
        ),
      ],
    },
    {
      condition: 'when a base and an entry write a list and the base repeats an item',
      findings: [
        createFinding(LawFamily.Presets, FindingCode.BaseClash, {
          detail: [
            'tool/presets/tool.yaml#r-a',
            `${KEY}:groups`,
          ],
          subject: 'tool/presets/tool.yaml',
        }),
      ],
      values: [
        buildMap({}),
      ],
      writes: [
        buildBaseWrite(
          'tool/presets/tool.yaml',
          plain,
          buildMap({
            groups: [
              'x',
              'x',
            ],
          }),
        ),
        buildEntryWrite(
          'r-a',
          plain,
          buildMap({
            groups: [
              'y',
            ],
          }),
        ),
      ],
    },
    {
      condition:
        'when the entry whose conditions strictly include the other one writes a scalar apart',
      findings: [],
      values: [
        'error',
      ],
      writes: [
        buildEntryWrite('r-a', plain, 'warn'),
        buildEntryWrite('r-a', typed, 'error'),
      ],
    },
    {
      condition: 'when a base and an entry write one scalar alike',
      findings: [],
      values: [
        'same',
      ],
      writes: [
        buildBaseWrite('tool/presets/tool.yaml', plain, 'same'),
        buildEntryWrite('r-a', plain, 'same'),
      ],
    },
    {
      condition: 'when an entry writes a scalar a base writes apart',
      findings: [],
      values: [
        'double',
      ],
      writes: [
        buildBaseWrite('tool/presets/tool.yaml', typed, 'single'),
        buildEntryWrite('r-a', plain, 'double'),
      ],
    },
    {
      condition: 'when two entries write a scalar apart under the same conditions',
      findings: [
        buildLeafClash(
          [
            'r-b',
            `${KEY}:`,
            'tool/presets/tool.yaml#r-a',
          ],
          'r-a',
        ),
      ],
      values: [],
      writes: [
        buildEntryWrite('r-b', plain, 'roomy'),
        buildEntryWrite('r-a', plain, 'compact'),
      ],
    },
    {
      condition: 'when two bases write a scalar apart under the same conditions',
      findings: [
        createFinding(LawFamily.Presets, FindingCode.BaseClash, {
          detail: [
            'tool/presets/tool.yaml#2',
            `${KEY}:`,
          ],
          subject: 'tool/presets/tool.yaml#1',
        }),
      ],
      values: [],
      writes: [
        buildBaseWrite('tool/presets/tool.yaml#1', plain, 1),
        buildBaseWrite('tool/presets/tool.yaml#2', plain, 2),
      ],
    },
    {
      condition: 'when two entries write a map and a scalar at one place under the same conditions',
      findings: [
        buildLeafClash(
          [
            'r-b',
            `${KEY}:message`,
            'tool/presets/tool.yaml#r-a',
          ],
          'r-a',
        ),
      ],
      values: [
        buildMap({}),
      ],
      writes: [
        buildEntryWrite(
          'r-a',
          plain,
          buildMap({
            message: 'short',
          }),
        ),
        buildEntryWrite(
          'r-b',
          plain,
          buildMap({
            message: buildMap({
              text: 'short',
            }),
          }),
        ),
      ],
    },
    {
      condition: 'when entries fill one item of a list by its field beside a plain item',
      findings: [],
      values: [
        buildMap({
          forbidden: [
            buildKeyedItem(
              'name',
              buildMap({
                name: 'no-cycle',
                from: buildMap({
                  path: '^a',
                }),
                severity: 'error',
              }),
            ),
            'plain',
          ],
        }),
      ],
      writes: [
        buildEntryWrite(
          'r-a',
          plain,
          buildMap({
            'forbidden[name=no-cycle]': buildMap({
              from: buildMap({
                path: '^a',
              }),
            }),
          }),
        ),
        buildEntryWrite(
          'r-b',
          plain,
          buildMap({
            forbidden: [
              'plain',
            ],
          }),
        ),
        buildEntryWrite(
          'r-a',
          typed,
          buildMap({
            'forbidden[name=no-cycle]': buildMap({
              severity: 'error',
            }),
          }),
        ),
      ],
    },
    {
      condition: 'as one item where a plain item has the field a key selects',
      findings: [],
      values: [
        buildMap({
          forbidden: [
            buildKeyedItem(
              'name',
              buildMap({
                name: 'no-cycle',
                severity: 'error',
              }),
            ),
          ],
        }),
      ],
      writes: [
        buildEntryWrite(
          'r-a',
          plain,
          buildMap({
            forbidden: [
              buildMap({
                name: 'no-cycle',
                severity: 'warn',
              }),
            ],
          }),
        ),
        buildEntryWrite(
          'r-b',
          typed,
          buildMap({
            'forbidden[name=no-cycle]': buildMap({
              severity: 'error',
            }),
          }),
        ),
      ],
    },
    {
      condition: 'as an item that holds only its field where a key writes it a scalar',
      findings: [],
      values: [
        buildMap({
          forbidden: [
            buildKeyedItem(
              'name',
              buildMap({
                name: 'no-cycle',
              }),
            ),
          ],
        }),
      ],
      writes: [
        buildEntryWrite(
          'r-a',
          plain,
          buildMap({
            'forbidden[name=no-cycle]': 'error',
          }),
        ),
      ],
    },
    {
      condition: 'as two items where keys select two values of a field',
      findings: [],
      values: [
        buildMap({
          forbidden: [
            buildKeyedItem(
              'name',
              buildMap({
                name: 'no-cycle',
                severity: 'error',
              }),
            ),
            buildKeyedItem(
              'name',
              buildMap({
                name: 'no-orphan',
                severity: 'warn',
              }),
            ),
          ],
        }),
      ],
      writes: [
        buildEntryWrite(
          'r-a',
          plain,
          buildMap({
            'forbidden[name=no-cycle]': buildMap({
              severity: 'error',
            }),
            'forbidden[name=no-orphan]': buildMap({
              severity: 'warn',
            }),
          }),
        ),
      ],
    },
    {
      condition: 'with the clash of two entries in an item a key selects, named by the key',
      findings: [
        buildLeafClash(
          [
            'r-b',
            `${KEY}:forbidden[name=no-cycle].severity`,
            'tool/presets/tool.yaml#r-a',
          ],
          'r-a',
        ),
      ],
      values: [
        buildMap({
          forbidden: [
            buildKeyedItem(
              'name',
              buildMap({
                name: 'no-cycle',
              }),
            ),
          ],
        }),
      ],
      writes: [
        buildEntryWrite(
          'r-a',
          plain,
          buildMap({
            'forbidden[name=no-cycle]': buildMap({
              severity: 'error',
            }),
          }),
        ),
        buildEntryWrite(
          'r-b',
          plain,
          buildMap({
            'forbidden[name=no-cycle]': buildMap({
              severity: 'warn',
            }),
          }),
        ),
      ],
    },
  ])('should merge what a file is written $condition', ({ findings, values, writes }) => {
    // Act
    const merged = mergeSettingWrites([], writes);

    // Assert
    expect(merged).toStrictEqual({
      findings,
      values,
    });
  });
});

describe('decideSettingWrites', () => {
  it('should keep every write that agrees with the one that holds, by the key it is given', () => {
    // Arrange
    const held = buildEntryWrite('r-a', typed, 'a');
    const agreeing = buildBaseWrite('tool/presets/tool.yaml', plain, 'a');

    // Act
    const decided = decideSettingWrites(
      [],
      [
        buildEntryWrite('r-b', plain, 'b'),
        held,
        agreeing,
      ],
      (write) => String(write.value),
    );

    // Assert
    expect(decided).toStrictEqual({
      findings: [],
      held: [
        held,
        agreeing,
      ],
    });
  });
});
