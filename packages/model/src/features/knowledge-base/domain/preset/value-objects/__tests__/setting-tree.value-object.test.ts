import { describe, expect, it } from 'bun:test';

import { buildMap } from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlValue } from '../../../document/value-objects';
import { writeVariable } from '../../../document/value-objects';
import { createJoin } from '../../../place/value-objects';
import { join } from '../../../place/value-objects/__tests__/join.fixtures';
import { ChapterId } from '../../../shelf/value-objects';
import {
  checkIsSelected,
  listPlainTexts,
  listSettingLeaves,
  listSettingLiterals,
  listSettingNodes,
  listSettingShapes,
  listSettingSplices,
  listSettingTexts,
  readItemKey,
  readRegex,
  readSettingList,
  readSettingMap,
  readSplice,
  readSplitItem,
  Shape,
  SpliceForm,
  unwrapFormat,
  unwrapSetting,
  writeCanonical,
  writeLeafKey,
  writeLeafName,
} from '../setting-tree.value-object';
import { buildCopy, buildJson, buildMarker, buildRegex } from './preset-settings.fixtures';

describe('readRegex', () => {
  it.each<{
    readonly condition: string;
    readonly read: ReturnType<typeof readRegex>;
    readonly setting: YamlValue;
  }>([
    {
      condition: 'the setting is tagged a regex',
      read: {
        tag: 'regex',
        value: 'a',
      },
      setting: buildRegex('a'),
    },
    {
      condition: 'the setting is under another tag',
      read: undefined,
      setting: buildCopy('a'),
    },
    {
      condition: 'the setting is plain',
      read: undefined,
      setting: 'a',
    },
  ])('should read the regex when $condition', ({ read, setting }) => {
    // Act
    const regex = readRegex(setting);

    // Assert
    expect(regex).toStrictEqual(read);
  });
});

describe('unwrapSetting', () => {
  it.each<{
    readonly condition: string;
    readonly setting: YamlValue;
    readonly unwrapped: YamlValue;
  }>([
    {
      condition: 'the setting is under a tag',
      setting: buildCopy('a'),
      unwrapped: 'a',
    },
    {
      condition: 'the setting is tagged a regex',
      setting: buildRegex('b'),
      unwrapped: {
        tag: 'regex',
        value: 'b',
      },
    },
    {
      condition: 'the setting is plain',
      setting: 3,
      unwrapped: 3,
    },
  ])('should give the value it holds when $condition', ({ setting, unwrapped }) => {
    // Act
    const held = unwrapSetting(setting);

    // Assert
    expect(held).toStrictEqual(unwrapped);
  });
});

describe('unwrapFormat', () => {
  it.each<{
    readonly condition: string;
    readonly setting: YamlValue;
    readonly unwrapped: YamlValue;
  }>([
    {
      condition: 'the setting is under a format tag',
      setting: buildJson(
        buildMap({
          a: 1,
        }),
      ),
      unwrapped: buildMap({
        a: 1,
      }),
    },
    {
      condition: 'the setting is under another tag',
      setting: buildCopy('a'),
      unwrapped: {
        tag: 'copy',
        value: 'a',
      },
    },
    {
      condition: 'the setting is plain',
      setting: 'a',
      unwrapped: 'a',
    },
  ])('should take a format tag off a setting when $condition', ({ setting, unwrapped }) => {
    // Act
    const merged = unwrapFormat(setting);

    // Assert
    expect(merged).toStrictEqual(unwrapped);
  });
});

describe('readSettingMap', () => {
  it.each<{
    readonly condition: string;
    readonly read: ReturnType<typeof readSettingMap>;
    readonly setting: YamlValue;
  }>([
    {
      condition: 'the setting is a plain map',
      read: buildMap({
        a: 1,
      }),
      setting: buildMap({
        a: 1,
      }),
    },
    {
      condition: 'the map is under a format tag',
      read: buildMap({
        a: 1,
      }),
      setting: buildJson(
        buildMap({
          a: 1,
        }),
      ),
    },
    {
      condition: 'the setting is a text',
      read: undefined,
      setting: 'a',
    },
  ])('should read the map when $condition', ({ read, setting }) => {
    // Act
    const map = readSettingMap(setting);

    // Assert
    expect(map).toStrictEqual(read);
  });
});

describe('readSettingList', () => {
  it.each<{
    readonly condition: string;
    readonly read: ReturnType<typeof readSettingList>;
    readonly setting: YamlValue;
  }>([
    {
      condition: 'the setting is a plain list',
      read: [
        'a',
      ],
      setting: [
        'a',
      ],
    },
    {
      condition: 'the list is under a format tag',
      read: [
        'b',
      ],
      setting: buildJson([
        'b',
      ]),
    },
    {
      condition: 'the setting is a map',
      read: undefined,
      setting: buildMap({}),
    },
  ])('should read the list when $condition', ({ read, setting }) => {
    // Act
    const list = readSettingList(setting);

    // Assert
    expect(list).toStrictEqual(read);
  });
});

describe('writeCanonical', () => {
  it('should write a setting with its keys sorted and its tags taken off', () => {
    // Arrange
    const setting = buildMap({
      b: [
        1,
        buildRegex('x'),
      ],
      a: buildJson(
        buildMap({
          d: true,
          c: 'y',
        }),
      ),
    });

    // Act
    const written = writeCanonical(setting);

    // Assert
    expect(written).toBe('{"a":{"c":"y","d":true},"b":[1,"x"]}');
  });
});

describe('listSettingLeaves', () => {
  it('should list each leaf by its path, an empty map a leaf and a list never walked', () => {
    // Arrange
    const setting = buildMap({
      'a.json': buildMap({
        empty: buildMap({}),
        list: [
          1,
        ],
        nested: buildMap({
          deep: 'x',
        }),
      }),
    });

    // Act
    const leaves = listSettingLeaves(setting);

    // Assert
    expect(leaves).toStrictEqual([
      {
        path: [
          'a.json',
          'empty',
        ],
        value: buildMap({}),
      },
      {
        path: [
          'a.json',
          'list',
        ],
        value: [
          1,
        ],
      },
      {
        path: [
          'a.json',
          'nested',
          'deep',
        ],
        value: 'x',
      },
    ]);
  });

  it('should list no leaf of a setting that is no map', () => {
    // Act
    const leaves = listSettingLeaves('a');

    // Assert
    expect(leaves).toStrictEqual([]);
  });
});

describe('writeLeafKey', () => {
  it("should key a leaf by its file's path, its guard dropped, and by its keys", () => {
    // Act
    const key = writeLeafKey([
      'a.json ? ok',
      'b',
      'c',
    ]);

    // Assert
    expect(key).toBe('a.json\u0000b\u0000c');
  });

  it('should key a leaf of no path as no file', () => {
    // Act
    const key = writeLeafKey([]);

    // Assert
    expect(key).toBe('');
  });
});

describe('writeLeafName', () => {
  it('should name a leaf by its file and its dotted keys', () => {
    // Act
    const name = writeLeafName([
      'a.json',
      'b',
      'c',
    ]);

    // Assert
    expect(name).toBe('a.json:b.c');
  });

  it('should name a leaf of no path by no file and no keys', () => {
    // Act
    const name = writeLeafName([]);

    // Assert
    expect(name).toBe(':');
  });
});

const textTree = buildMap({
  'a.json': [
    'plain',
    buildRegex(buildMarker('code')),
    3,
  ],
});

describe('listPlainTexts', () => {
  it('should list the keys and texts of a setting, never a regex', () => {
    // Act
    const texts = listPlainTexts(textTree);

    // Assert
    expect(texts).toStrictEqual([
      'a.json',
      'plain',
    ]);
  });
});

describe('listSettingTexts', () => {
  it('should list the keys and texts of a setting, a regex among them', () => {
    // Act
    const texts = listSettingTexts(textTree);

    // Assert
    expect(texts).toStrictEqual([
      'a.json',
      'plain',
      buildMarker('code'),
    ]);
  });
});

describe('listSettingNodes', () => {
  it('should list every node under a tag, a regex never walked', () => {
    // Arrange
    const inner = buildRegex([
      'r',
    ]);
    const setting = buildJson(
      buildMap({
        k: [
          'v',
          inner,
        ],
      }),
    );

    // Act
    const nodes = listSettingNodes(setting);

    // Assert
    expect(nodes).toStrictEqual([
      setting,
      'k',
      [
        'v',
        inner,
      ],
      'v',
      inner,
    ]);
  });
});

describe('listSettingSplices', () => {
  it('should list each marker a setting splices, in a key, negated or plain', () => {
    // Arrange
    const setting = buildMap({
      [`${buildMarker('a')}/x`]: [
        `!${buildMarker('b')}`,
        `${buildMarker('c')} and ${buildMarker('d')}`,
        buildMarker('e'),
        3,
        buildMarker('g.include'),
        buildMarker('h.exclude'),
      ],
      skipped: buildRegex(buildMarker('f')),
    });

    // Act
    const splices = listSettingSplices(setting);

    // Assert
    expect(splices).toStrictEqual([
      {
        concept: 'a',
        form: SpliceForm.Key,
      },
      {
        concept: 'b',
        form: SpliceForm.Negated,
      },
      {
        concept: 'c',
        form: SpliceForm.Plain,
      },
      {
        concept: 'd',
        form: SpliceForm.Plain,
      },
      {
        concept: 'e',
        form: SpliceForm.Plain,
      },
      {
        concept: 'g',
        form: SpliceForm.Include,
      },
      {
        concept: 'h',
        form: SpliceForm.Exclude,
      },
    ]);
  });
});

describe('readSplitItem', () => {
  it.each<{
    readonly condition: string;
    readonly raw: YamlValue;
    readonly split: ReturnType<typeof readSplitItem>;
  }>([
    {
      condition: 'it is the include part of a place',
      raw: buildMarker('book/a.include'),
      split: {
        concept: 'book/a',
        form: SpliceForm.Include,
      },
    },
    {
      condition: 'it is the module names of a place',
      raw: buildMarker('a.module'),
      split: {
        concept: 'a',
        form: SpliceForm.Module,
      },
    },
    {
      condition: 'it is the exclude part of a place',
      raw: buildMarker('a.exclude'),
      split: {
        concept: 'a',
        form: SpliceForm.Exclude,
      },
    },
    {
      condition: 'text stands around the part',
      raw: `!${buildMarker('a.include')}`,
      split: undefined,
    },
    {
      condition: 'it names no part',
      raw: buildMarker('a'),
      split: undefined,
    },
    {
      condition: 'it is no text',
      raw: 3,
      split: undefined,
    },
  ])('should read $split when $condition', ({ raw, split }) => {
    // Act
    const read = readSplitItem(raw);

    // Assert
    expect(read).toStrictEqual(split);
  });
});

describe('readItemKey', () => {
  it.each<{
    readonly condition: string;
    readonly key: string;
    readonly read: ReturnType<typeof readItemKey>;
  }>([
    {
      condition: 'when the key selects an item of a list by a field',
      key: 'forbidden[name=no-cycle]',
      read: {
        equals: 'no-cycle',
        field: 'name',
        list: 'forbidden',
      },
    },
    {
      condition: 'when the key is a plain key',
      key: 'forbidden',
      read: undefined,
    },
    {
      condition: "when the list's name holds a bracket",
      key: 'a]forbidden[name=no-cycle]',
      read: undefined,
    },
    {
      condition: 'when more of the key follows the item',
      key: 'forbidden[name=no-cycle].json',
      read: undefined,
    },
  ])('should read the item a key names $condition', ({ key, read }) => {
    // Act
    const selector = readItemKey(key);

    // Assert
    expect(selector).toStrictEqual(read);
  });
});

describe('checkIsSelected', () => {
  it.each<{
    readonly condition: string;
    readonly equals: string;
    readonly isSelected: boolean;
    readonly member: YamlValue;
  }>([
    {
      condition: "when the item's field writes the key's value",
      equals: 'no-cycle',
      isSelected: true,
      member: buildMap({
        name: 'no-cycle',
      }),
    },
    {
      condition: "when the item's field writes another value",
      equals: 'no-cycle',
      isSelected: false,
      member: buildMap({
        name: 'no-orphan',
      }),
    },
    {
      condition: 'when the item is no map',
      equals: 'no-cycle',
      isSelected: false,
      member: 'no-cycle',
    },
    {
      condition: "when the item's field writes the key's value as a number",
      equals: '3',
      isSelected: true,
      member: buildMap({
        name: 3,
      }),
    },
    {
      condition: "when the item's field writes the key's value as a boolean",
      equals: 'true',
      isSelected: true,
      member: buildMap({
        name: true,
      }),
    },
    {
      condition: "when the item's field is a list that holds the key's value",
      equals: 'no-cycle',
      isSelected: false,
      member: buildMap({
        name: [
          'no-cycle',
        ],
      }),
    },
  ])(
    'should answer $isSelected to whether the key selects an item $condition',
    ({ equals, isSelected, member }) => {
      // Act
      const answer = checkIsSelected(
        {
          equals,
          field: 'name',
          list: 'forbidden',
        },
        member,
      );

      // Assert
      expect(answer).toBe(isSelected);
    },
  );
});

describe('listSettingShapes', () => {
  it('should give each place a setting writes its shape, a key that selects an item giving its list a list', () => {
    // Act
    const shapes = listSettingShapes(
      buildMap({
        'forbidden[name=no-cycle]': buildMap({
          severity: 'error',
        }),
        n: 1,
        x: [
          'a',
        ],
      }),
      [
        'a.json',
      ],
    );

    // Assert
    expect(shapes).toStrictEqual([
      {
        path: [
          'a.json',
        ],
        shape: Shape.Map,
      },
      {
        path: [
          'a.json',
          'forbidden',
        ],
        shape: Shape.List,
      },
      {
        path: [
          'a.json',
          'n',
        ],
        shape: Shape.Scalar,
      },
      {
        path: [
          'a.json',
          'x',
        ],
        shape: Shape.List,
      },
    ]);
  });
});

describe('readSplice', () => {
  it.each<{
    readonly concept: string;
    readonly condition: string;
    readonly form: SpliceForm;
    readonly isWritable: boolean;
  }>([
    {
      concept: 'area',
      condition: 'when a plain list holds the one marker that holds a `!`',
      form: SpliceForm.Plain,
      isWritable: true,
    },
    {
      concept: 'area',
      condition: 'when a negated item reads a place that holds a `!`',
      form: SpliceForm.Negated,
      isWritable: false,
    },
    {
      concept: 'loop',
      condition: 'when a reference has no flat form',
      form: SpliceForm.Key,
      isWritable: false,
    },
    {
      concept: 'feature',
      condition: 'when keys read a place that holds no `!`',
      form: SpliceForm.Key,
      isWritable: true,
    },
  ])(
    'should read whether the splice of $concept is writable: $isWritable $condition',
    ({ concept, form, isWritable }) => {
      // Act
      const spliced = readSplice(join, concept, form);

      // Assert
      expect(spliced).toStrictEqual({
        globs: join.splice(concept).globs,
        isWritable,
      });
    },
  );
});

describe('readSplice of a part', () => {
  it.each<{
    readonly concept: string;
    readonly condition: string;
    readonly form: SpliceForm;
    readonly globs: readonly string[];
    readonly isWritable: boolean;
  }>([
    {
      concept: 'area',
      condition: 'the include part of a place that holds a `!`',
      form: SpliceForm.Include,
      globs: [
        'src/features/*/**',
      ],
      isWritable: true,
    },
    {
      concept: 'area',
      condition: 'the exclude part of a place that holds a `!`',
      form: SpliceForm.Exclude,
      globs: [
        'src/features/old/**',
      ],
      isWritable: true,
    },
    {
      concept: 'twins',
      condition: 'the exclude part of a place two of whose markers hold `!`',
      form: SpliceForm.Exclude,
      globs: [
        'a/**',
        'b/**',
      ],
      isWritable: true,
    },
    {
      concept: 'neg-bear',
      condition: 'a part of a place that negates a place holding `!`',
      form: SpliceForm.Include,
      globs: [],
      isWritable: false,
    },
    {
      concept: 'deep',
      condition:
        'the module names of a place led by any folders, each folder with what lies below it',
      form: SpliceForm.Module,
      globs: [
        '**.a',
        '**.a.**',
        '**.a.b.c',
        '**.a.b.c.**',
      ],
      isWritable: true,
    },
    {
      concept: 'area',
      condition: 'the module names of a place that holds a `!`',
      form: SpliceForm.Module,
      globs: [],
      isWritable: false,
    },
    {
      concept: 'neg-bear',
      condition: 'the module names of a place that negates a place holding `!`',
      form: SpliceForm.Module,
      globs: [],
      isWritable: false,
    },
  ])(
    'should read the globs of $concept and writable $isWritable for $condition',
    ({ concept, form, globs, isWritable }) => {
      // Act
      const spliced = readSplice(join, concept, form);

      // Assert
      expect(spliced).toStrictEqual({
        globs,
        isWritable,
      });
    },
  );
});

describe('listSettingLiterals', () => {
  it('should list the keys and values a setting writes, a guard cut off a key', () => {
    // Arrange
    const setting = buildMap({
      'a ? cond': [
        'x',
        true,
      ],
      b: buildMap({
        c: 2,
      }),
      copied: buildCopy('f.txt'),
      placed: buildRegex(buildMarker('a')),
      none: undefined,
    });

    // Act
    const literals = listSettingLiterals(setting);

    // Assert
    expect(literals).toStrictEqual({
      keys: [
        'a',
        'b',
        'copied',
        'placed',
        'none',
        'c',
      ],
      values: [
        [
          'x',
          true,
        ],
        'x',
        2,
      ],
    });
  });
});

describe('readSplice of module names', () => {
  const moduleJoin = createJoin({
    kindsOf: (concept) =>
      new Set([
        concept,
      ]),
    markers: new Map(
      Object.entries({
        cycle: [
          '**/a/',
          writeVariable('marker.cycle'),
        ],
        excluding: [
          '**/a/',
          '!**/a/b/',
        ],
        led: [
          '**/a/',
          'src/b/',
        ],
      }).map(([concept, globs]) => [
        concept,
        {
          chapter: ChapterId.create('core'),
          concept,
          globs,
          place: 'core',
          with: [],
        },
      ]),
    ),
    scope: undefined,
  });

  it.each<{
    readonly concept: string;
    readonly condition: string;
  }>([
    {
      concept: 'cycle',
      condition: 'its place is broken, though every glob it reads writes',
    },
    {
      concept: 'excluding',
      condition: 'its place holds a `!`, though every positive glob writes',
    },
    {
      concept: 'led',
      condition: 'one of its globs writes and another does not',
    },
  ])('should write none of $concept when $condition', ({ concept }) => {
    // Act
    const spliced = readSplice(moduleJoin, concept, SpliceForm.Module);

    // Assert
    expect(spliced.isWritable).toBe(false);
  });
});
