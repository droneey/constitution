import { describe, expect, it } from 'bun:test';

import { readYaml } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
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
  listSettingTexts,
  readItemKey,
  readSplice,
  Shape,
  SpliceForm,
  unwrapFormat,
  writeCanonical,
  writeLeafKey,
  writeLeafName,
} from '../setting-tree.value-object';

describe('unwrapFormat', () => {
  it('should take a format tag off a setting', () => {
    // Act
    const merged = unwrapFormat(readYaml('!json { a: 1 }'));

    // Assert
    expect(merged).toStrictEqual(readYaml('{ a: 1 }'));
  });
});

describe('writeCanonical', () => {
  it('should write a setting with its keys sorted and its tags taken off', () => {
    // Act
    const written = writeCanonical(readYaml('{ b: [1, !regex x], a: !json { d: true, c: y } }'));

    // Assert
    expect(written).toBe('{"a":{"c":"y","d":true},"b":[1,"x"]}');
  });
});

describe('listSettingLeaves', () => {
  it('should list each leaf by its path, an empty map a leaf and a list never walked', () => {
    // Act
    const leaves = listSettingLeaves(
      readYaml('a.json: { empty: {}, list: [1], nested: { deep: x } }'),
    );

    // Assert
    expect(leaves).toStrictEqual([
      {
        path: [
          'a.json',
          'empty',
        ],
        value: readYaml('{}'),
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
  it.each<{
    readonly condition: string;
    readonly key: string;
    readonly path: readonly string[];
  }>([
    {
      condition: "by its file's path, its guard dropped, and by its keys",
      key: 'a.json\u0000b\u0000c',
      path: [
        'a.json ? ok',
        'b',
        'c',
      ],
    },
    {
      condition: 'as no file when it has no path',
      key: '',
      path: [],
    },
  ])('should key a leaf $condition', ({ key, path }) => {
    // Act
    const written = writeLeafKey(path);

    // Assert
    expect(written).toBe(key);
  });
});

describe('writeLeafName', () => {
  it('should name a leaf of no path by no file and no keys', () => {
    // Act
    const name = writeLeafName([]);

    // Assert
    expect(name).toBe(':');
  });
});

const textTree = readYaml('a.json: [plain, !regex [x], 3]');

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
      'x',
    ]);
  });
});

describe('listSettingNodes', () => {
  it('should list every node under a tag, a regex never walked', () => {
    // Act
    const nodes = listSettingNodes(readYaml('!json { k: [v, !regex [r]] }'));

    // Assert
    expect(nodes).toStrictEqual([
      readYaml('!json { k: [v, !regex [r]] }'),
      'k',
      readYaml('[v, !regex [r]]'),
      'v',
      readYaml('!regex [r]'),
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
    readonly member: string;
  }>([
    {
      condition: "when the item's field writes the key's value",
      equals: 'no-cycle',
      isSelected: true,
      member: 'name: no-cycle',
    },
    {
      condition: "when the item's field writes another value",
      equals: 'no-cycle',
      isSelected: false,
      member: 'name: no-orphan',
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
      member: 'name: 3',
    },
    {
      condition: "when the item's field writes the key's value as a boolean",
      equals: 'true',
      isSelected: true,
      member: 'name: true',
    },
    {
      condition: "when the item's field is a list that holds the key's value",
      equals: 'no-cycle',
      isSelected: false,
      member: 'name: [no-cycle]',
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
        readYaml(member),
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
      readYaml(`
        forbidden[name=no-cycle]: { severity: error }
        n: 1
        x: [a]
      `),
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

  const moduleJoin = createJoin({
    kindsOf: (concept) =>
      new Set([
        concept,
      ]),
    markers: new Map(
      Object.entries({
        cycle: [
          '**/a/',
          `\${marker.cycle}`,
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
  ])('should write no module names of $concept when $condition', ({ concept }) => {
    // Act
    const spliced = readSplice(moduleJoin, concept, SpliceForm.Module);

    // Assert
    expect(spliced.isWritable).toBe(false);
  });
});

describe('listSettingLiterals', () => {
  it('should list the keys and values a setting writes, a guard cut off a key', () => {
    // Arrange
    const setting = readYaml(`
      a ? cond: [x, true]
      b: { c: 2 }
      copied: !copy f.txt
      placed: !regex \${marker.a}
      none: ~
    `);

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
