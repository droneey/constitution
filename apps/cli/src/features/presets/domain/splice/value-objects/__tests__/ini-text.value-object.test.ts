import { describe, expect, it } from 'bun:test';

import type { Edit } from '../../../shared/value-objects';
import {
  insertItemAt,
  removeAt,
  removeItemAt,
  setAt,
} from '../../../shared/value-objects/__tests__/edit.fixtures';
import { readAt, stepToItem } from '../../../shared/value-objects/__tests__/leaf-path.fixtures';
import { readTree } from '../../../shared/value-objects/__tests__/tree.fixtures';
import { ParseStatus, RenderStatus, SpliceStatus } from '..';
import { IniText } from '../ini-text.value-object';
import { spliceAll } from './splice.fixtures';

describe('IniText.parse', () => {
  it.each([
    {
      condition:
        'when a whole number passes the safe range, an empty header and a comment hold no key',
      text: 'big = 99999999999999999999\n[]\n; c = 1\n  = x\n',
      tree: "{'': {big: '99999999999999999999'}}",
    },
    {
      condition: 'when keys come before a section',
      text: 'a = 1\nb = true\n\n[s]\nc = x # y\n',
      tree: "{'': {a: 1, b: true}, s: {c: 'x # y'}}",
    },
    {
      condition: 'when a value only looks like a number or is false',
      text: 'n = -1\nh = 0x1\nm = 12\nf = false\nk = a]\n#x = 1\nabc\n',
      tree: "{'': {n: '-1', h: '0x1', m: 12, f: false, k: 'a]'}}",
    },
    {
      condition: 'when a header is indented, holds an equals sign, or is empty after a section',
      text: ' [s] \nk = 1\n[a=b]\n[t]\n[ab\n[]\nj = 2\n',
      tree: '{s: {k: 1}, a=b: {}, t: {j: 2}}',
    },
    {
      condition: 'when a section is empty and a line is a comment',
      text: '; c\n[e]\r\n',
      tree: '{e: {}}',
    },
  ])('should read the tree $condition', ({ text, tree }) => {
    // Act
    const parsed = IniText.parse(text);

    // Assert
    expect(parsed).toStrictEqual({
      status: ParseStatus.Parsed,
      tree: readTree(tree),
    });
  });
});

describe('IniText.render', () => {
  it.each([
    {
      condition: 'when the preamble comes between sections',
      text: 'a = 1\n\n[s]\nb = false\nc = x\n\n[t]\nd = 3\n',
      tree: "{s: {b: false, c: x}, '': {a: 1}, t: {d: 3}}",
    },
    {
      condition: 'when it holds only a section',
      text: '[s]\nb = x\n',
      tree: '{s: {b: x}}',
    },
  ])('should write the file $condition', ({ text, tree }) => {
    // Act
    const rendered = IniText.render(readTree(tree));

    // Assert
    expect(rendered).toStrictEqual({
      status: RenderStatus.Rendered,
      text,
    });
  });

  it.each([
    {
      condition: 'when a key outside a section holds a scalar',
      tree: '{s: {b: x}, a: 1}',
    },
    {
      condition: 'when a section holds a map',
      tree: '{s: {a: 1, b: {}}}',
    },
    {
      condition: 'when the tree is a list',
      tree: '[]',
    },
  ])('should write no file $condition', ({ tree }) => {
    // Act
    const rendered = IniText.render(readTree(tree));

    // Assert
    expect(rendered).toStrictEqual({
      status: RenderStatus.Unrendered,
    });
  });
});

describe('IniText.spliceEdit', () => {
  it.each<{
    readonly condition: string;
    readonly edit: Edit;
    readonly spliced: string;
    readonly text: string;
  }>([
    {
      condition: 'when a key in a section changes',
      edit: setAt(readAt('s', 'a'), 2),
      spliced: '[s]\r\na  =  2   \r\n',
      text: '[s]\r\na  =  1   \r\n',
    },
    {
      condition: 'when a key before the first section changes',
      edit: setAt(readAt('', 'root'), true),
      spliced: 'root = true\n\n[*]\nindent_size = 4\n',
      text: 'root = false\n\n[*]\nindent_size = 4\n',
    },
    {
      condition: "when a key is added after its section's last key",
      edit: setAt(readAt('s', 'b'), 'x'),
      spliced: '[s]\na = 1\nb = x\n\n[t]\n',
      text: '[s]\na = 1\n\n[t]\n',
    },
    {
      condition: 'when a key is added after the last key before the first section',
      edit: setAt(readAt('', 'x'), 1),
      spliced: 'root = true\nx = 1\n\n[*]\nindent_size = 4\n',
      text: 'root = true\n\n[*]\nindent_size = 4\n',
    },
    {
      condition: 'when a key is added to a section that holds none and another section holds it',
      edit: setAt(readAt('s', 'a'), 2),
      spliced: '[s]\na = 2\n[t]\na = 1\n',
      text: '[s]\n[t]\na = 1\n',
    },
    {
      condition: 'when a key is added before the first section',
      edit: setAt(readAt('', 'k'), 1),
      spliced: 'k = 1\n[s]\n',
      text: '[s]\n',
    },
    {
      condition: 'when a new section goes before the first section',
      edit: setAt(readAt('n'), readTree('{a: 1}')),
      spliced: 'x = 1\n[n]\na = 1\n\n[s]\n',
      text: 'x = 1\n[s]\n',
    },
    {
      condition: 'when a new section goes into a file with none',
      edit: setAt(readAt('n'), readTree('{a: 1}')),
      spliced: 'x = 1\n[n]\na = 1\n',
      text: 'x = 1\n',
    },
    {
      condition: 'when a key is removed',
      edit: removeAt(readAt('s', 'a')),
      spliced: '[s]\nb = 2\n',
      text: '[s]\na = 1\nb = 2\n',
    },
    {
      condition: 'when a key with an empty value changes',
      edit: setAt(readAt('s', 'a'), 2),
      spliced: '[s]\na =2\n',
      text: '[s]\na =\n',
    },
    {
      condition: 'when a preamble goes into a file of comments',
      edit: setAt(readAt(''), readTree('{a: 1}')),
      spliced: 'a = 1\n\n; c\n',
      text: '; c\n',
    },
    {
      condition: 'when a preamble goes before a comment and a section',
      edit: setAt(readAt(''), readTree('{a: 1}')),
      spliced: 'a = 1\n\n; c\n[s]\n',
      text: '; c\n[s]\n',
    },
  ])('should splice the edit $condition', ({ edit, spliced, text }) => {
    // Act
    const answer = spliceAll(IniText, {
      edits: [
        edit,
      ],
      text,
    });

    // Assert
    expect(answer).toBe(spliced);
  });

  it.each<{
    readonly condition: string;
    readonly edit: Edit;
    readonly text: string;
  }>([
    {
      condition: 'when a new preamble meets keys before the first section',
      edit: setAt(readAt(''), readTree('{a: 1}')),
      text: 'x = 1\n; c\n',
    },
    {
      condition: 'when a key held twice is set',
      edit: setAt(readAt('s', 'a'), 3),
      text: '[s]\na = 1\na = 2\n',
    },
    {
      condition: 'when a key held twice is removed',
      edit: removeAt(readAt('s', 'a')),
      text: '[s]\na = 1\na = 2\n',
    },
    {
      condition: 'when a key of a section held twice is set',
      edit: setAt(readAt('s', 'a'), 2),
      text: '[s]\na = 1\n[s]\n',
    },
    {
      condition: 'when a key of a section held twice is removed',
      edit: removeAt(readAt('s', 'a')),
      text: '[s]\na = 1\n[s]\n',
    },
    {
      condition: 'when a scalar is set at a list item of a section',
      edit: setAt(readAt('s', stepToItem(0)), 1),
      text: '[s]\n',
    },
    {
      condition: 'when a map is set at a list item of a section',
      edit: setAt(readAt('s', stepToItem(0)), readTree('{a: 1}')),
      text: '',
    },
    {
      condition: 'when a scalar is set deeper than a key',
      edit: setAt(readAt('s', 'a', 'b'), 1),
      text: '[s]\n',
    },
    {
      condition: 'when a scalar is set at a list item of a key',
      edit: setAt(readAt('s', 'a', stepToItem(0)), 1),
      text: '[s]\n',
    },
    {
      condition: 'when a map is set at the empty path',
      edit: setAt([], readTree('{a: 1}')),
      text: '',
    },
    {
      condition: 'when the removed key is absent',
      edit: removeAt(readAt('s', 'a')),
      text: '[s]\n',
    },
    {
      condition: 'when the section of a new key is absent',
      edit: setAt(readAt('s', 'a'), 1),
      text: '',
    },
    {
      condition: 'when the value is a list',
      edit: setAt(readAt('', 'a'), []),
      text: '',
    },
    {
      condition: 'when a new section is already held',
      edit: setAt(readAt('s'), new Map()),
      text: '[s]\n',
    },
    {
      condition: 'when a new section holds a map',
      edit: setAt(readAt('s'), readTree('{a: {}}')),
      text: '',
    },
    {
      condition: 'when a map is set inside a section',
      edit: setAt(readAt('s', 'a'), new Map()),
      text: '[s]\n',
    },
    {
      condition: 'when what is removed lies deeper than a key',
      edit: removeAt(readAt('s', 'a', 'b')),
      text: '[s]\n',
    },
    {
      condition: 'when a list item is removed by its path',
      edit: removeAt(readAt(stepToItem('a'))),
      text: '',
    },
    {
      condition: 'when an item is inserted',
      edit: insertItemAt([], 0, 'a'),
      text: '',
    },
    {
      condition: 'when an item is removed',
      edit: removeItemAt([], 0),
      text: '',
    },
  ])('should refuse the edit $condition', ({ edit, text }) => {
    // Act
    const answer = IniText.spliceEdit({
      edit,
      text,
    });

    // Assert
    expect(answer).toStrictEqual({
      status: SpliceStatus.Refused,
    });
  });
});
