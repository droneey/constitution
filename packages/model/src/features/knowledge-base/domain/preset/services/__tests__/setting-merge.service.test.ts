import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '../../../document/value-objects';
import { readYaml } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import type { Finding } from '../../../finding/value-objects';
import { createFinding, FindingCode, LawFamily } from '../../../finding/value-objects';
import type { SettingWrite } from '../setting-merge.service';
import { decideSettingWrites, mergeSettingWrites } from '../setting-merge.service';
import { buildEntryFinding } from './preset-laws.fixtures';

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

const scripted = new Set([
  'core',
  'python',
  'tool',
]);

const buildEntryWrite = (
  rule: string,
  conditions: ReadonlySet<string>,
  text: string,
): SettingWrite => ({
  conditions,
  file: `tool/presets/tool.yaml#${rule}`,
  key: KEY,
  rule,
  selector: undefined,
  value: readYaml(text),
});

const buildBaseWrite = (
  file: string,
  conditions: ReadonlySet<string>,
  text: string,
): SettingWrite => ({
  conditions,
  file,
  key: KEY,
  rule: undefined,
  selector: undefined,
  value: readYaml(text),
});

const buildLeafClash = (name: string): Finding =>
  buildEntryFinding(FindingCode.LeafClash, 'r-a', 'r-b', name, 'tool/presets/tool.yaml#r-a');

const buildBaseClash = (subject: string, ...detail: readonly string[]): Finding =>
  createFinding(LawFamily.Presets, FindingCode.BaseClash, {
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
        readYaml(`
          rules: { names: [todo, foo], recommended: true }
          workspaces: { mode: isolated }
        `),
      ],
      writes: [
        buildBaseWrite(
          'tool/presets/tool.yaml',
          plain,
          'rules: { names: [todo], recommended: true }',
        ),
        buildEntryWrite('r-a', plain, 'workspaces: { mode: isolated }'),
        buildEntryWrite('r-b', plain, 'rules: { names: [foo, todo] }'),
      ],
    },
    {
      condition: 'when one entry writes a list alone and its repeats stay as written',
      findings: [],
      values: [
        readYaml('groups: [a, ":BLANK_LINE:", b, ":BLANK_LINE:", a]'),
      ],
      writes: [
        buildEntryWrite('r-a', plain, 'groups: [a, ":BLANK_LINE:", b, ":BLANK_LINE:", a]'),
      ],
    },
    {
      condition: 'when two entries write a list and one of them repeats an item',
      findings: [
        buildLeafClash(`${KEY}:groups`),
      ],
      values: [
        readYaml('{}'),
      ],
      writes: [
        buildEntryWrite('r-a', plain, 'groups: [x, y]'),
        buildEntryWrite('r-b', typed, 'groups: [y, x, x]'),
      ],
    },
    {
      condition: 'when a base and an entry write a list and the base repeats an item',
      findings: [
        buildBaseClash('tool/presets/tool.yaml', 'tool/presets/tool.yaml#r-a', `${KEY}:groups`),
      ],
      values: [
        readYaml('{}'),
      ],
      writes: [
        buildBaseWrite('tool/presets/tool.yaml', plain, 'groups: [x, x]'),
        buildEntryWrite('r-a', plain, 'groups: [y]'),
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
        buildLeafClash(`${KEY}:`),
      ],
      values: [],
      writes: [
        buildEntryWrite('r-b', plain, 'roomy'),
        buildEntryWrite('r-a', plain, 'compact'),
      ],
    },
    {
      condition:
        'when two entries write a scalar apart under conditions neither of which includes the other',
      findings: [
        buildLeafClash(`${KEY}:`),
      ],
      values: [],
      writes: [
        buildEntryWrite('r-a', scripted, 'compact'),
        buildEntryWrite('r-b', typed, 'roomy'),
      ],
    },
    {
      condition: 'when two bases write a scalar apart under the same conditions',
      findings: [
        buildBaseClash('tool/presets/tool.yaml#1', 'tool/presets/tool.yaml#2', `${KEY}:`),
      ],
      values: [],
      writes: [
        buildBaseWrite('tool/presets/tool.yaml#1', plain, '1'),
        buildBaseWrite('tool/presets/tool.yaml#2', plain, '2'),
      ],
    },
    {
      condition: 'when two entries write a map and a scalar at one place under the same conditions',
      findings: [
        buildLeafClash(`${KEY}:message`),
      ],
      values: [
        readYaml('{}'),
      ],
      writes: [
        buildEntryWrite('r-a', plain, 'message: short'),
        buildEntryWrite('r-b', plain, 'message: { text: short }'),
      ],
    },
    {
      condition: 'when entries fill one item of a list by its field beside a plain item',
      findings: [],
      values: [
        readYaml(`
          forbidden:
            - !keyed-item { field: name, item: { name: no-cycle, from: { path: ^a }, severity: error } }
            - plain
        `),
      ],
      writes: [
        buildEntryWrite('r-a', plain, 'forbidden[name=no-cycle]: { from: { path: ^a } }'),
        buildEntryWrite('r-b', plain, 'forbidden: [plain]'),
        buildEntryWrite('r-a', typed, 'forbidden[name=no-cycle]: { severity: error }'),
      ],
    },
    {
      condition: 'as one item where a plain item has the field a key selects',
      findings: [],
      values: [
        readYaml(`
          forbidden:
            - !keyed-item { field: name, item: { name: no-cycle, severity: error } }
        `),
      ],
      writes: [
        buildEntryWrite('r-a', plain, 'forbidden: [{ name: no-cycle, severity: warn }]'),
        buildEntryWrite('r-b', typed, 'forbidden[name=no-cycle]: { severity: error }'),
      ],
    },
    {
      condition: 'as an item that holds only its field where a key writes it a scalar',
      findings: [],
      values: [
        readYaml(`
          forbidden:
            - !keyed-item { field: name, item: { name: no-cycle } }
        `),
      ],
      writes: [
        buildEntryWrite('r-a', plain, 'forbidden[name=no-cycle]: error'),
      ],
    },
    {
      condition: 'as two items where keys select two values of a field',
      findings: [],
      values: [
        readYaml(`
          forbidden:
            - !keyed-item { field: name, item: { name: no-cycle, severity: error } }
            - !keyed-item { field: name, item: { name: no-orphan, severity: warn } }
        `),
      ],
      writes: [
        buildEntryWrite(
          'r-a',
          plain,
          `
            forbidden[name=no-cycle]: { severity: error }
            forbidden[name=no-orphan]: { severity: warn }
          `,
        ),
      ],
    },
    {
      condition: 'with the clash of two entries in an item a key selects, named by the key',
      findings: [
        buildLeafClash(`${KEY}:forbidden[name=no-cycle].severity`),
      ],
      values: [
        readYaml(`
          forbidden:
            - !keyed-item { field: name, item: { name: no-cycle } }
        `),
      ],
      writes: [
        buildEntryWrite('r-a', plain, 'forbidden[name=no-cycle]: { severity: error }'),
        buildEntryWrite('r-b', plain, 'forbidden[name=no-cycle]: { severity: warn }'),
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
