import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import { Edit, EditKind } from '../edit.value-object';
import { insertItemAt, removeAt, removeItemAt, setAt } from './edit.fixtures';
import { readAt, stepToItem, stepToKeyed } from './leaf-path.fixtures';
import { readTree } from './tree.fixtures';

const tree = readTree('{a: 1, l: [{n: x}, p]}');

describe('Edit.apply', () => {
  it.each<{
    readonly condition: string;
    readonly edit: Edit;
    readonly edited: YamlValue;
  }>([
    {
      condition: 'when a new key is set',
      edit: setAt(readAt('b'), 2),
      edited: readTree('{a: 1, l: [{n: x}, p], b: 2}'),
    },
    {
      condition: "when a keyed item's field is set",
      edit: setAt(readAt('l', stepToKeyed('n', 'x'), 's'), true),
      edited: readTree('{a: 1, l: [{n: x, s: true}, p]}'),
    },
    {
      condition: 'when a key is removed',
      edit: removeAt(readAt('a')),
      edited: readTree('{l: [{n: x}, p]}'),
    },
    {
      condition: 'when an item is inserted and the list is reached by its key',
      edit: insertItemAt(readAt('l'), 1, 'q'),
      edited: readTree('{a: 1, l: [{n: x}, q, p]}'),
    },
    {
      condition: 'when an item is removed',
      edit: removeItemAt(readAt('l'), 0),
      edited: readTree('{a: 1, l: [p]}'),
    },
    {
      condition: 'when the list is a scalar',
      edit: removeItemAt(readAt('a'), 0),
      edited: tree,
    },
    {
      condition: 'when a key is set below a scalar',
      edit: setAt(readAt('a', 'b'), 1),
      edited: tree,
    },
    {
      condition: 'when a keyed item is set below a scalar',
      edit: setAt(readAt('a', stepToKeyed('n', 'x')), 1),
      edited: tree,
    },
    {
      condition: 'when a keyed item is removed by its key',
      edit: removeAt(readAt('l', stepToKeyed('n', 'x'))),
      edited: tree,
    },
    {
      condition: 'when the keyed item is absent',
      edit: removeAt(readAt('l', stepToKeyed('n', 'z'), 's')),
      edited: tree,
    },
    {
      condition: 'when a path runs through a plain item',
      edit: removeAt(readAt('l', stepToItem('p'))),
      edited: tree,
    },
    {
      condition: 'when the whole text is removed',
      edit: removeAt([]),
      edited: '',
    },
  ])('should give the tree the edit makes $condition', ({ edit, edited }) => {
    // Act
    const applied = Edit.apply(tree, edit);

    // Assert
    expect(applied).toStrictEqual(edited);
  });

  it('should report an edit by the leaf it changes when it is an item or a key', () => {
    // Act
    const leaves = [
      Edit.readLeaf({
        index: 0,
        kind: EditKind.RemoveItem,
        leaf: readAt(stepToItem('p')),
        list: [],
      }),
      Edit.readLeaf(removeAt(readAt('a'))),
    ];

    // Assert
    expect(leaves).toStrictEqual([
      readAt(stepToItem('p')),
      readAt('a'),
    ]);
  });
});
