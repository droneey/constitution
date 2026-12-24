import { describe, expect, it } from 'bun:test';

import { FindStatus } from '..';
import { LeafPath } from '../leaf-path.value-object';
import { readAt, stepToItem, stepToKeyed } from './leaf-path.fixtures';
import { readTree } from './tree.fixtures';

const tree = readTree('{l: [{n: a, s: 1}, x]}');

describe('LeafPath.find', () => {
  it.each<{
    readonly condition: string;
    readonly found: string | number;
    readonly path: LeafPath;
  }>([
    {
      condition: "when a keyed item's field is asked for",
      found: 1,
      path: readAt('l', stepToKeyed('n', 'a'), 's'),
    },
    {
      condition: 'when a plain item is asked for',
      found: 'x',
      path: readAt('l', stepToItem('x')),
    },
  ])('should find the node $condition', ({ found, path }) => {
    // Act
    const node = LeafPath.find(tree, path);

    // Assert
    expect(node).toStrictEqual({
      status: FindStatus.Found,
      value: found,
    });
  });

  it.each<{
    readonly condition: string;
    readonly path: LeafPath;
  }>([
    {
      condition: 'when a key is absent',
      path: readAt('z'),
    },
    {
      condition: 'when the item is absent',
      path: readAt('l', stepToItem('y')),
    },
    {
      condition: 'when an item is asked of a map',
      path: readAt(stepToItem('x')),
    },
    {
      condition: 'when a step follows an absent node',
      path: readAt('z', 'y'),
    },
  ])('should find no node $condition', ({ path }) => {
    // Act
    const node = LeafPath.find(tree, path);

    // Assert
    expect(node).toStrictEqual({
      status: FindStatus.Missing,
    });
  });
});

describe('LeafPath.read and LeafPath.write', () => {
  it.each<{
    readonly condition: string;
    readonly written: string;
  }>([
    {
      condition: 'when a segment is none',
      written: '[null]',
    },
    {
      condition: 'when a segment holds a value with no field',
      written: '[{"v":"x"}]',
    },
    {
      condition: 'when a segment holds a field with no value',
      written: '[{"f":"n"}]',
    },
    {
      condition: 'when one segment of several is no object',
      written: '[{"k":"a"},1]',
    },
    {
      condition: 'when the path is no list',
      written: '"a"',
    },
  ])('should read no path $condition', ({ written }) => {
    // Act
    const path = LeafPath.read(JSON.parse(written));

    // Assert
    expect(path).toBeUndefined();
  });

  it('should read back the path it writes when its key is read', () => {
    // Arrange
    const path = readAt('a', stepToKeyed('n', 'x'), stepToItem(readTree('{a: 1}')));

    // Act
    const key = LeafPath.writeKey(path);

    // Assert
    expect([
      key,
      LeafPath.readKey(key),
      LeafPath.readKey('"a"'),
    ]).toStrictEqual([
      '[{"k":"a"},{"f":"n","v":"x"},{"i":{"a":1}}]',
      path,
      [],
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly path: LeafPath;
    readonly isStart: boolean;
  }>([
    {
      condition: 'when the start is a prefix',
      path: readAt('a', 'b'),
      isStart: true,
    },
    {
      condition: 'when the start is longer',
      path: [],
      isStart: false,
    },
    {
      condition: 'when a segment differs',
      path: readAt('b'),
      isStart: false,
    },
  ])('should tell whether a path starts with another $condition', ({ path, isStart }) => {
    // Act
    const starts = LeafPath.checkStartsWith({
      path,
      start: readAt('a'),
    });

    // Assert
    expect(starts).toBe(isStart);
  });
});
