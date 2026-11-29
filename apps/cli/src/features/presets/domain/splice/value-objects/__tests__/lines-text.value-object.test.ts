import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import type { Edit } from '../../../shared/value-objects';
import { EditKind } from '../../../shared/value-objects';
import type { Rendered } from '../file-text.value-object';
import { LinesText } from '../lines-text.value-object';
import { spliceAll } from './splice.fixtures';

describe('LinesText.parse', () => {
  it.each<{
    readonly condition: string;
    readonly lines: readonly string[];
    readonly text: string;
  }>([
    {
      condition: 'when each line ends in an end of line',
      lines: [
        '# c',
        '',
        'a',
      ],
      text: '# c\r\n\r\na\r\n',
    },
    {
      condition: 'when the last line has none',
      lines: [
        'a',
        'b',
      ],
      text: 'a\nb',
    },
    {
      condition: 'when the file is empty',
      lines: [],
      text: '',
    },
  ])('should read each line as an item $condition', ({ lines, text }) => {
    // Act
    const parsed = LinesText.parse(text);

    // Assert
    expect(parsed).toStrictEqual({
      isParsed: true,
      tree: lines,
    });
  });
});

describe('LinesText.render', () => {
  it.each<{
    readonly condition: string;
    readonly rendered: Rendered;
    readonly tree: YamlValue;
  }>([
    {
      condition: 'when every item is a scalar',
      rendered: {
        isRendered: true,
        text: 'a\n1\ntrue\n',
      },
      tree: [
        'a',
        1,
        true,
      ],
    },
    {
      condition: 'when an item is a map',
      rendered: {
        isRendered: false,
      },
      tree: [
        new Map(),
      ],
    },
    {
      condition: 'when the tree is a map',
      rendered: {
        isRendered: false,
      },
      tree: new Map(),
    },
  ])('should write one item per line $condition', ({ rendered, tree }) => {
    // Act
    const written = LinesText.render(tree);

    // Assert
    expect(written).toStrictEqual(rendered);
  });
});

describe('LinesText.splice', () => {
  it.each<{
    readonly condition: string;
    readonly edits: readonly Edit[];
    readonly spliced: string | undefined;
    readonly text: string;
  }>([
    {
      condition: 'when an item goes first and another is removed',
      edits: [
        {
          index: 0,
          kind: EditKind.InsertItem,
          leaf: [],
          list: [],
          value: 'z',
        },
        {
          index: 2,
          kind: EditKind.RemoveItem,
          leaf: [],
          list: [],
        },
      ],
      spliced: 'z\r\na\r\n',
      text: 'a\r\nb\r\n',
    },
    {
      condition: 'when an item goes into a file whose last line has no end of line',
      edits: [
        {
          index: 1,
          kind: EditKind.InsertItem,
          leaf: [],
          list: [],
          value: 'b',
        },
      ],
      spliced: 'a\nb\n',
      text: 'a',
    },
    {
      condition: 'when an item goes into an empty file',
      edits: [
        {
          index: 0,
          kind: EditKind.InsertItem,
          leaf: [],
          list: [],
          value: 'a',
        },
      ],
      spliced: 'a\n',
      text: '',
    },
    {
      condition: 'when the only item is removed',
      edits: [
        {
          index: 0,
          kind: EditKind.RemoveItem,
          leaf: [],
          list: [],
        },
      ],
      spliced: '',
      text: 'a\n',
    },
    {
      condition: 'when the item is a map',
      edits: [
        {
          index: 0,
          kind: EditKind.InsertItem,
          leaf: [],
          list: [],
          value: new Map(),
        },
      ],
      spliced: undefined,
      text: '',
    },
    {
      condition: 'when a key is set',
      edits: [
        {
          kind: EditKind.Set,
          path: [],
          value: [],
        },
      ],
      spliced: undefined,
      text: '',
    },
    {
      condition: 'when an edit follows a refused one',
      edits: [
        {
          kind: EditKind.Remove,
          path: [],
        },
        {
          index: 0,
          kind: EditKind.RemoveItem,
          leaf: [],
          list: [],
        },
      ],
      spliced: undefined,
      text: 'a\n',
    },
  ])('should splice the edits by line $condition', ({ edits, spliced, text }) => {
    // Act
    const answer = spliceAll(LinesText, {
      edits,
      text,
    });

    // Assert
    expect(answer).toStrictEqual(spliced);
  });
});
