import { describe, expect, it } from 'bun:test';

import { mapOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlValue } from '../../../document/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { createFinding, FindingCode, LawFamily } from '../../../finding/value-objects';
import { PresetTag } from '../../value-objects';
import { taggedOf } from '../../value-objects/__tests__/preset-settings.fixtures';
import type { SettingWrite } from '../setting-merge.service';
import { decideWrites, mergeWrites } from '../setting-merge.service';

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

const entryWrite = (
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

const baseWrite = (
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

const keyedItemOf = (field: string, member: YamlValue): YamlValue =>
  taggedOf(
    'keyed-item',
    mapOf({
      field,
      item: member,
    }),
  );

const leafClashOf = (detail: readonly string[], subject: string): Finding =>
  createFinding(LawFamily.PresetEntries, FindingCode.LeafClash, {
    detail,
    subject,
  });

describe('mergeWrites', () => {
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
        mapOf({
          rules: mapOf({
            names: [
              'todo',
              'foo',
            ],
            recommended: true,
          }),
          workspaces: mapOf({
            mode: 'isolated',
          }),
        }),
      ],
      writes: [
        baseWrite(
          'tool/presets/tool.yaml',
          plain,
          mapOf({
            rules: mapOf({
              names: [
                'todo',
              ],
              recommended: true,
            }),
          }),
        ),
        entryWrite(
          'r-a',
          plain,
          mapOf({
            workspaces: mapOf({
              mode: 'isolated',
            }),
          }),
        ),
        entryWrite(
          'r-b',
          plain,
          mapOf({
            rules: mapOf({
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
      condition:
        'when the entry whose conditions strictly include the other one writes a scalar apart',
      findings: [],
      values: [
        'error',
      ],
      writes: [
        entryWrite('r-a', plain, 'warn'),
        entryWrite('r-a', typed, 'error'),
      ],
    },
    {
      condition: 'when a leaf the project keeps once written and a plain one write one value apart',
      findings: [],
      values: [
        'b',
      ],
      writes: [
        entryWrite('r-a', plain, taggedOf(PresetTag.Default, 'a')),
        entryWrite('r-a', typed, 'b'),
      ],
    },
    {
      condition:
        'when a leaf the project keeps once written and a plain one write the same value apart',
      findings: [],
      values: [
        'a',
      ],
      writes: [
        entryWrite('r-a', plain, taggedOf(PresetTag.Default, 'a')),
        entryWrite('r-a', typed, 'a'),
      ],
    },
    {
      condition: 'when two leaves the project keeps once written write values apart',
      findings: [],
      values: [
        taggedOf(PresetTag.Default, 'b'),
      ],
      writes: [
        entryWrite('r-a', plain, taggedOf(PresetTag.Default, 'a')),
        entryWrite('r-a', typed, taggedOf(PresetTag.Default, 'b')),
      ],
    },
    {
      condition: 'when a base and an entry write one scalar alike',
      findings: [],
      values: [
        'same',
      ],
      writes: [
        baseWrite('tool/presets/tool.yaml', plain, 'same'),
        entryWrite('r-a', plain, 'same'),
      ],
    },
    {
      condition: 'when an entry writes a scalar a base writes apart',
      findings: [],
      values: [
        'double',
      ],
      writes: [
        baseWrite('tool/presets/tool.yaml', typed, 'single'),
        entryWrite('r-a', plain, 'double'),
      ],
    },
    {
      condition: 'when two entries write a scalar apart under the same conditions',
      findings: [
        leafClashOf(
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
        entryWrite('r-b', plain, 'roomy'),
        entryWrite('r-a', plain, 'compact'),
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
        baseWrite('tool/presets/tool.yaml#1', plain, 1),
        baseWrite('tool/presets/tool.yaml#2', plain, 2),
      ],
    },
    {
      condition: 'when two entries write a map and a scalar at one place under the same conditions',
      findings: [
        leafClashOf(
          [
            'r-b',
            `${KEY}:message`,
            'tool/presets/tool.yaml#r-a',
          ],
          'r-a',
        ),
      ],
      values: [
        mapOf({}),
      ],
      writes: [
        entryWrite(
          'r-a',
          plain,
          mapOf({
            message: 'short',
          }),
        ),
        entryWrite(
          'r-b',
          plain,
          mapOf({
            message: mapOf({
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
        mapOf({
          forbidden: [
            keyedItemOf(
              'name',
              mapOf({
                name: 'no-cycle',
                from: mapOf({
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
        entryWrite(
          'r-a',
          plain,
          mapOf({
            'forbidden[name=no-cycle]': mapOf({
              from: mapOf({
                path: '^a',
              }),
            }),
          }),
        ),
        entryWrite(
          'r-b',
          plain,
          mapOf({
            forbidden: [
              'plain',
            ],
          }),
        ),
        entryWrite(
          'r-a',
          typed,
          mapOf({
            'forbidden[name=no-cycle]': mapOf({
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
        mapOf({
          forbidden: [
            keyedItemOf(
              'name',
              mapOf({
                name: 'no-cycle',
                severity: 'error',
              }),
            ),
          ],
        }),
      ],
      writes: [
        entryWrite(
          'r-a',
          plain,
          mapOf({
            forbidden: [
              mapOf({
                name: 'no-cycle',
                severity: 'warn',
              }),
            ],
          }),
        ),
        entryWrite(
          'r-b',
          typed,
          mapOf({
            'forbidden[name=no-cycle]': mapOf({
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
        mapOf({
          forbidden: [
            keyedItemOf(
              'name',
              mapOf({
                name: 'no-cycle',
              }),
            ),
          ],
        }),
      ],
      writes: [
        entryWrite(
          'r-a',
          plain,
          mapOf({
            'forbidden[name=no-cycle]': 'error',
          }),
        ),
      ],
    },
    {
      condition: 'as two items where keys select two values of a field',
      findings: [],
      values: [
        mapOf({
          forbidden: [
            keyedItemOf(
              'name',
              mapOf({
                name: 'no-cycle',
                severity: 'error',
              }),
            ),
            keyedItemOf(
              'name',
              mapOf({
                name: 'no-orphan',
                severity: 'warn',
              }),
            ),
          ],
        }),
      ],
      writes: [
        entryWrite(
          'r-a',
          plain,
          mapOf({
            'forbidden[name=no-cycle]': mapOf({
              severity: 'error',
            }),
            'forbidden[name=no-orphan]': mapOf({
              severity: 'warn',
            }),
          }),
        ),
      ],
    },
    {
      condition: 'with the clash of two entries in an item a key selects, named by the key',
      findings: [
        leafClashOf(
          [
            'r-b',
            `${KEY}:forbidden[name=no-cycle].severity`,
            'tool/presets/tool.yaml#r-a',
          ],
          'r-a',
        ),
      ],
      values: [
        mapOf({
          forbidden: [
            keyedItemOf(
              'name',
              mapOf({
                name: 'no-cycle',
              }),
            ),
          ],
        }),
      ],
      writes: [
        entryWrite(
          'r-a',
          plain,
          mapOf({
            'forbidden[name=no-cycle]': mapOf({
              severity: 'error',
            }),
          }),
        ),
        entryWrite(
          'r-b',
          plain,
          mapOf({
            'forbidden[name=no-cycle]': mapOf({
              severity: 'warn',
            }),
          }),
        ),
      ],
    },
  ])('should merge what a file is written $condition', ({ findings, values, writes }) => {
    // Act
    const merged = mergeWrites([], writes);

    // Assert
    expect(merged).toStrictEqual({
      findings,
      values,
    });
  });
});

describe('decideWrites', () => {
  it('should keep every write that agrees with the one that holds, by the key it is given', () => {
    // Arrange
    const held = entryWrite('r-a', typed, 'a');
    const agreeing = baseWrite('tool/presets/tool.yaml', plain, 'a');

    // Act
    const decided = decideWrites(
      [],
      [
        entryWrite('r-b', plain, 'b'),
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
