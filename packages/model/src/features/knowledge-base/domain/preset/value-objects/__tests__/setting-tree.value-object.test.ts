import { describe, expect, it } from 'bun:test';

import { mapOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlValue } from '../../../document/value-objects';
import { join } from '../../../place/value-objects/__tests__/join.fixtures';
import {
  checkIsSelected,
  listLeaves,
  listNodes,
  listPlainTexts,
  listSettingLiterals,
  listSettingTexts,
  listShapes,
  listSplices,
  readItemKey,
  readRegex,
  readSettingList,
  readSettingMap,
  readSplice,
  Shape,
  SpliceForm,
  unwrapFormat,
  unwrapSetting,
  writeCanonical,
  writeLeafKey,
  writeLeafName,
} from '../setting-tree.value-object';
import { copyOf, jsonOf, markerOf, regexOf } from './preset-settings.fixtures';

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
      setting: regexOf('a'),
    },
    {
      condition: 'the setting is under another tag',
      read: undefined,
      setting: copyOf('a'),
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
      setting: copyOf('a'),
      unwrapped: 'a',
    },
    {
      condition: 'the setting is tagged a regex',
      setting: regexOf('b'),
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
      setting: jsonOf(
        mapOf({
          a: 1,
        }),
      ),
      unwrapped: mapOf({
        a: 1,
      }),
    },
    {
      condition: 'the setting is under another tag',
      setting: copyOf('a'),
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
      read: mapOf({
        a: 1,
      }),
      setting: mapOf({
        a: 1,
      }),
    },
    {
      condition: 'the map is under a format tag',
      read: mapOf({
        a: 1,
      }),
      setting: jsonOf(
        mapOf({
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
      setting: jsonOf([
        'b',
      ]),
    },
    {
      condition: 'the setting is a map',
      read: undefined,
      setting: mapOf({}),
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
    const setting = mapOf({
      b: [
        1,
        regexOf('x'),
      ],
      a: jsonOf(
        mapOf({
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

describe('listLeaves', () => {
  it('should list each leaf by its path, an empty map a leaf and a list never walked', () => {
    // Arrange
    const setting = mapOf({
      'a.json': mapOf({
        empty: mapOf({}),
        list: [
          1,
        ],
        nested: mapOf({
          deep: 'x',
        }),
      }),
    });

    // Act
    const leaves = listLeaves(setting);

    // Assert
    expect(leaves).toStrictEqual([
      {
        path: [
          'a.json',
          'empty',
        ],
        value: mapOf({}),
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
    const leaves = listLeaves('a');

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

const textTree = mapOf({
  'a.json': [
    'plain',
    regexOf(markerOf('code')),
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
      markerOf('code'),
    ]);
  });
});

describe('listNodes', () => {
  it('should list every node under a tag, a regex never walked', () => {
    // Arrange
    const inner = regexOf([
      'r',
    ]);
    const setting = jsonOf(
      mapOf({
        k: [
          'v',
          inner,
        ],
      }),
    );

    // Act
    const nodes = listNodes(setting);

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

describe('listSplices', () => {
  it('should list each marker a setting splices, in a key, negated or plain', () => {
    // Arrange
    const setting = mapOf({
      [`${markerOf('a')}/x`]: [
        `!${markerOf('b')}`,
        `${markerOf('c')} and ${markerOf('d')}`,
        markerOf('e'),
        3,
      ],
      skipped: regexOf(markerOf('f')),
    });

    // Act
    const splices = listSplices(setting);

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
    ]);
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
      member: mapOf({
        name: 'no-cycle',
      }),
    },
    {
      condition: "when the item's field writes another value",
      equals: 'no-cycle',
      isSelected: false,
      member: mapOf({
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
      member: mapOf({
        name: 3,
      }),
    },
    {
      condition: "when the item's field writes the key's value as a boolean",
      equals: 'true',
      isSelected: true,
      member: mapOf({
        name: true,
      }),
    },
    {
      condition: "when the item's field is a list that holds the key's value",
      equals: 'no-cycle',
      isSelected: false,
      member: mapOf({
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

describe('listShapes', () => {
  it('should give each place a setting writes its shape, a key that selects an item giving its list a list', () => {
    // Act
    const shapes = listShapes(
      mapOf({
        'forbidden[name=no-cycle]': mapOf({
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
    readonly isUnwritable: boolean;
  }>([
    {
      concept: 'area',
      condition: 'when a plain list holds the one marker that holds a `!`',
      form: SpliceForm.Plain,
      isUnwritable: false,
    },
    {
      concept: 'area',
      condition: 'when a negated item reads a place that holds a `!`',
      form: SpliceForm.Negated,
      isUnwritable: true,
    },
    {
      concept: 'loop',
      condition: 'when a reference has no flat form',
      form: SpliceForm.Key,
      isUnwritable: true,
    },
    {
      concept: 'feature',
      condition: 'when keys read a place that holds no `!`',
      form: SpliceForm.Key,
      isUnwritable: false,
    },
  ])(
    'should read whether the splice of $concept is unwritable: $isUnwritable $condition',
    ({ concept, form, isUnwritable }) => {
      // Act
      const spliced = readSplice(join, concept, form);

      // Assert
      expect(spliced).toStrictEqual({
        globs: join.splice(concept).globs,
        isUnwritable,
      });
    },
  );
});

describe('listSettingLiterals', () => {
  it('should list the keys and values a setting writes, a guard cut off a key', () => {
    // Arrange
    const setting = mapOf({
      'a ? cond': [
        'x',
        true,
      ],
      b: mapOf({
        c: 2,
      }),
      copied: copyOf('f.txt'),
      placed: regexOf(markerOf('a')),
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
