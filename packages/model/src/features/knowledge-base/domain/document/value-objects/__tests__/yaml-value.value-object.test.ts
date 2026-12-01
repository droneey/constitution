import { describe, expect, it } from 'bun:test';

import { YamlReadStatus } from '..';
import type { YamlMap, YamlTagged } from '../yaml-value.value-object';
import { YamlKind, YamlRead, YamlRefusal, YamlValue } from '../yaml-value.value-object';

const map: YamlMap = new Map([
  [
    'id',
    'std',
  ],
]);

const tagged: YamlTagged = {
  tag: 'regex',
  value: 'spoon',
};

describe('YamlValue.readAsList', () => {
  it.each<{
    readonly condition: string;
    readonly node: YamlValue;
    readonly read: readonly YamlValue[] | undefined;
  }>([
    {
      condition: 'it is a list',
      node: [
        'a',
      ],
      read: [
        'a',
      ],
    },
    {
      condition: 'it is a map',
      node: map,
      read: undefined,
    },
    {
      condition: 'it is a text',
      node: 'a',
      read: undefined,
    },
  ])('should read a node as $read when $condition', ({ node, read }) => {
    // Act
    const list = YamlValue.readAsList(node);

    // Assert
    expect(list).toStrictEqual(read);
  });
});

describe('YamlValue.readAsMap', () => {
  it.each<{
    readonly condition: string;
    readonly node: YamlValue;
    readonly read: YamlMap | undefined;
  }>([
    {
      condition: 'it is a map',
      node: map,
      read: map,
    },
    {
      condition: 'it is a list',
      node: [],
      read: undefined,
    },
    {
      condition: 'it is a tagged node',
      node: tagged,
      read: undefined,
    },
  ])('should read a node as $read when $condition', ({ node, read }) => {
    // Act
    const found = YamlValue.readAsMap(node);

    // Assert
    expect(found).toStrictEqual(read);
  });
});

describe('YamlValue.readAsTagged', () => {
  it.each<{
    readonly condition: string;
    readonly node: YamlValue;
    readonly read: YamlTagged | undefined;
  }>([
    {
      condition: 'it is a tagged node',
      node: tagged,
      read: tagged,
    },
    {
      condition: 'it is a list',
      node: [],
      read: undefined,
    },
    {
      condition: 'it is a map',
      node: map,
      read: undefined,
    },
    {
      condition: 'it is a number',
      node: 3,
      read: undefined,
    },
  ])('should read a node as $read when $condition', ({ node, read }) => {
    // Act
    const found = YamlValue.readAsTagged(node);

    // Assert
    expect(found).toStrictEqual(read);
  });
});

describe('YamlValue.readAsText', () => {
  it.each<{
    readonly condition: string;
    readonly node: YamlValue;
    readonly read: string | undefined;
  }>([
    {
      condition: 'it is a text',
      node: 'spoon',
      read: 'spoon',
    },
    {
      condition: 'it is a boolean',
      node: true,
      read: undefined,
    },
    {
      condition: 'it is none',
      node: undefined,
      read: undefined,
    },
  ])('should read a node as $read when $condition', ({ node, read }) => {
    // Act
    const text = YamlValue.readAsText(node);

    // Assert
    expect(text).toBe(read);
  });
});

describe('YamlValue.untag', () => {
  it.each<{
    readonly condition: string;
    readonly node: YamlValue;
    readonly read: YamlValue;
  }>([
    {
      condition: 'it is a tagged node',
      node: tagged,
      read: 'spoon',
    },
    {
      condition: 'it is a number',
      node: 4,
      read: 4,
    },
  ])('should read a node as $read when $condition', ({ node, read }) => {
    // Act
    const untagged = YamlValue.untag(node);

    // Assert
    expect(untagged).toStrictEqual(read);
  });
});

describe('YamlValue.listItems', () => {
  it.each<{
    readonly condition: string;
    readonly items: readonly YamlValue[];
    readonly node: YamlValue;
  }>([
    {
      condition: 'it is a list',
      items: [
        'a',
        2,
      ],
      node: [
        'a',
        2,
      ],
    },
    {
      condition: 'it is a text',
      items: [],
      node: 'a',
    },
  ])('should list $items of a node when $condition', ({ items, node }) => {
    // Act
    const listed = YamlValue.listItems(node);

    // Assert
    expect(listed).toStrictEqual(items);
  });
});

describe('YamlValue.listTexts', () => {
  it("should read a list's texts, skipping any other member", () => {
    // Act
    const read = YamlValue.listTexts([
      'a',
      3,
      'b',
    ]);

    // Assert
    expect(read).toStrictEqual([
      'a',
      'b',
    ]);
  });
});

describe('YamlValue.findEnum', () => {
  it.each<{
    readonly condition: string;
    readonly found: string | undefined;
    readonly node: YamlValue;
  }>([
    {
      condition: 'it writes a known member',
      found: 'should',
      node: 'should',
    },
    {
      condition: 'it writes a member it does not know',
      found: undefined,
      node: 'may',
    },
  ])('should find $found when $condition', ({ found, node }) => {
    // Arrange
    const known = [
      'must',
      'should',
    ];

    // Act
    const member = YamlValue.findEnum(node, known);

    // Assert
    expect(member).toBe(found);
  });
});

describe('YamlValue.getKind', () => {
  it.each<{
    readonly condition: string;
    readonly kind: YamlKind;
    readonly node: YamlValue;
  }>([
    {
      condition: 'it is none',
      kind: YamlKind.None,
      node: undefined,
    },
    {
      condition: 'it is a list',
      kind: YamlKind.List,
      node: [],
    },
    {
      condition: 'it is a map',
      kind: YamlKind.Map,
      node: map,
    },
    {
      condition: 'it is tagged',
      kind: YamlKind.Tagged,
      node: tagged,
    },
    {
      condition: 'it is a text',
      kind: YamlKind.Text,
      node: 'spoon',
    },
    {
      condition: 'it is a number',
      kind: YamlKind.Number,
      node: 3,
    },
    {
      condition: 'it is a boolean',
      kind: YamlKind.Boolean,
      node: false,
    },
  ])('should give the kind $kind when $condition', ({ kind, node }) => {
    // Act
    const found = YamlValue.getKind(node);

    // Assert
    expect(found).toBe(kind);
  });
});

describe('YamlValue.listKind', () => {
  it.each<{
    readonly condition: string;
    readonly kind: readonly string[];
    readonly node: YamlValue;
  }>([
    {
      condition: 'it is untagged',
      kind: [
        YamlKind.List,
      ],
      node: [],
    },
    {
      condition: 'it is tagged',
      kind: [
        YamlKind.Tagged,
        'regex',
      ],
      node: tagged,
    },
  ])('should name its kind, and its tag where it has one, when $condition', ({ kind, node }) => {
    // Act
    const listed = YamlValue.listKind(node);

    // Assert
    expect(listed).toStrictEqual(kind);
  });
});

describe('YamlRead.listRefusal', () => {
  it.each<{
    readonly condition: string;
    readonly detail: readonly string[];
    readonly refused: Extract<
      YamlRead,
      {
        readonly status: YamlReadStatus.Refused;
      }
    >;
  }>([
    {
      condition: 'the library places it',
      detail: [
        YamlRefusal.Unparsable,
        '2',
        '5',
      ],
      refused: {
        at: {
          column: 5,
          line: 2,
        },
        cause: YamlRefusal.Unparsable,
        status: YamlReadStatus.Refused,
      },
    },
    {
      condition: 'nothing places it',
      detail: [
        YamlRefusal.AliasCycle,
      ],
      refused: {
        cause: YamlRefusal.AliasCycle,
        status: YamlReadStatus.Refused,
      },
    },
  ])(
    'should name the cause, and its line and column where given, when $condition',
    ({ detail, refused }) => {
      // Act
      const listed = YamlRead.listRefusal(refused);

      // Assert
      expect(listed).toStrictEqual(detail);
    },
  );
});

describe('YamlValue.checkIsMap', () => {
  it.each<{
    readonly condition: string;
    readonly isMap: boolean;
    readonly node: YamlValue;
  }>([
    {
      condition: 'it is a map',
      isMap: true,
      node: map,
    },
    {
      condition: 'it is a list',
      isMap: false,
      node: [],
    },
  ])('should hold a node a map: $isMap when $condition', ({ isMap, node }) => {
    // Act
    const answer = YamlValue.checkIsMap(node);

    // Assert
    expect(answer).toBe(isMap);
  });
});
