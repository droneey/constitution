import { describe, expect, it } from 'bun:test';

import {
  YamlKind,
  YamlRead,
  YamlReadStatus,
  YamlRefusal,
  YamlValue,
} from '../yaml-value.value-object';

const map = new Map([
  [
    'id',
    'std',
  ],
]);

const list = [
  'a',
  2,
];

const tagged = {
  tag: 'regex',
  value: 'spoon',
};

describe('YamlValue', () => {
  it.each<{
    readonly condition: string;
    readonly node: YamlValue;
    readonly read: (node: YamlValue) => YamlValue;
  }>([
    {
      condition: 'a list read as a list',
      node: list,
      read: YamlValue.readAsList,
    },
    {
      condition: 'a map read as a map',
      node: map,
      read: YamlValue.readAsMap,
    },
    {
      condition: 'a tagged node read as one',
      node: tagged,
      read: YamlValue.readAsTagged,
    },
    {
      condition: 'a text read as a text',
      node: 'spoon',
      read: YamlValue.readAsText,
    },
    {
      condition: 'an untagged node with its tag taken off',
      node: 4,
      read: YamlValue.untag,
    },
  ])('should give the node itself when it is $condition', ({ node, read }) => {
    // Act
    const found = read(node);

    // Assert
    expect(found).toStrictEqual(node);
  });

  it.each<{
    readonly condition: string;
    readonly node: YamlValue;
    readonly read: (node: YamlValue) => YamlValue;
  }>([
    {
      condition: 'a map is read as a list',
      node: map,
      read: YamlValue.readAsList,
    },
    {
      condition: 'a text is read as a list',
      node: 'a',
      read: YamlValue.readAsList,
    },
    {
      condition: 'a list is read as a map',
      node: list,
      read: YamlValue.readAsMap,
    },
    {
      condition: 'a tagged node is read as a map',
      node: tagged,
      read: YamlValue.readAsMap,
    },
    {
      condition: 'a list is read as a tagged node',
      node: list,
      read: YamlValue.readAsTagged,
    },
    {
      condition: 'a map is read as a tagged node',
      node: map,
      read: YamlValue.readAsTagged,
    },
    {
      condition: 'a number is read as a tagged node',
      node: 3,
      read: YamlValue.readAsTagged,
    },
    {
      condition: 'a boolean is read as a text',
      node: true,
      read: YamlValue.readAsText,
    },
  ])('should give none when $condition', ({ node, read }) => {
    // Act
    const found = read(node);

    // Assert
    expect(found).toBeUndefined();
  });

  it('should take the tag off a tagged node', () => {
    // Act
    const untagged = YamlValue.untag(tagged);

    // Assert
    expect(untagged).toBe('spoon');
  });

  it('should list no item of a node that is no list', () => {
    // Act
    const listed = YamlValue.listItems('a');

    // Assert
    expect(listed).toStrictEqual([]);
  });

  it("should list a list's texts, skipping any other member", () => {
    // Act
    const texts = YamlValue.listTexts(list);

    // Assert
    expect(texts).toStrictEqual([
      'a',
    ]);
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
      node: list,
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
      node: list,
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
