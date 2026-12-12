import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import type { Edit } from '../../../shared/value-objects';
import { EditKind } from '../../../shared/value-objects';
import { ParseStatus, RenderStatus } from '..';
import type { Rendered } from '../file-text.value-object';
import { MarkdownText } from '../markdown-text.value-object';
import { spliceAll } from './splice.fixtures';

const insertAt = (index: number, block: YamlValue): Edit => ({
  index,
  kind: EditKind.InsertItem,
  leaf: [],
  list: [],
  value: block,
});

const removeAt = (index: number): Edit => ({
  index,
  kind: EditKind.RemoveItem,
  leaf: [],
  list: [],
});

describe('MarkdownText.parse', () => {
  it.each<{
    readonly blocks: readonly string[];
    readonly condition: string;
    readonly text: string;
  }>([
    {
      blocks: [
        '@PROJECT.md',
        'The rules: the Constitution.',
        '## Dev',
      ],
      condition: 'when a paragraph is wrapped and its blank lines hold spaces',
      text: '@PROJECT.md\r\n\r\nThe rules:\r\n  the Constitution.\r\n \t\r\n## Dev\r\n',
    },
    {
      blocks: [
        'a',
        '```bash\nx  \n\n  y\n```',
        'b',
      ],
      condition: 'when a fence interrupts a paragraph and another follows it',
      text: 'a\n```bash\nx  \n\n  y\n```\nb\n',
    },
    {
      blocks: [
        '~~~~\n```\n~~~\n~~~~~  ',
        'c',
      ],
      condition: 'when only a longer fence of the same mark closes a fence',
      text: '~~~~\n```\n~~~\n~~~~~  \nc\n',
    },
    {
      blocks: [
        '````\n```\n````',
      ],
      condition: 'when a shorter fence lies inside a fence of four',
      text: '````\n```\n````\n',
    },
    {
      blocks: [
        '```\n~~~~\na ```\n```',
      ],
      condition: 'when another mark or a fence past a line start lies inside a fence',
      text: '```\n~~~~\na ```\n```\n',
    },
    {
      blocks: [
        'x ```y z',
      ],
      condition: 'when a line holds a fence past its start',
      text: 'x ```y\nz\n',
    },
    {
      blocks: [
        '```\n```js\n```',
      ],
      condition: 'when a fence with an info string lies inside a fence',
      text: '```\n```js\n```\n',
    },
    {
      blocks: [
        '  ```\n  a\n\n  ```',
      ],
      condition: 'when a fence is indented',
      text: '  ```\n  a\n\n  ```\n',
    },
    {
      blocks: [
        '```\na\n\nb',
      ],
      condition: 'when a fence is never closed',
      text: '```\na\n\nb',
    },
    {
      blocks: [
        '`` x',
        'y',
      ],
      condition: 'when two backticks open no fence',
      text: '``\nx\n\ny\n',
    },
    {
      blocks: [],
      condition: 'when the file is empty',
      text: '',
    },
  ])('should read each block as an item $condition', ({ blocks, text }) => {
    // Act
    const parsed = MarkdownText.parse(text);

    // Assert
    expect(parsed).toStrictEqual({
      status: ParseStatus.Parsed,
      tree: blocks,
    });
  });

  it('should read no tree when a line is a marker of a merge', () => {
    // Act
    const parsed = MarkdownText.parse('```\n=======\n```\n');

    // Assert
    expect(parsed).toStrictEqual({
      status: ParseStatus.Unparsed,
    });
  });
});

describe('MarkdownText.render', () => {
  it.each<{
    readonly condition: string;
    readonly rendered: Rendered;
    readonly tree: YamlValue;
  }>([
    {
      condition: 'when every item is a scalar',
      rendered: {
        status: RenderStatus.Rendered,
        text: '@PROJECT.md\n\n```\na\n```\n\n1\n\ntrue\n',
      },
      tree: [
        '@PROJECT.md',
        '```\na\n```',
        1,
        true,
      ],
    },
    {
      condition: 'when an item is a map',
      rendered: {
        status: RenderStatus.Unrendered,
      },
      tree: [
        'a',
        new Map(),
      ],
    },
    {
      condition: 'when the tree is a map',
      rendered: {
        status: RenderStatus.Unrendered,
      },
      tree: new Map(),
    },
  ])('should write one block per item $condition', ({ rendered, tree }) => {
    // Act
    const written = MarkdownText.render(tree);

    // Assert
    expect(written).toStrictEqual(rendered);
  });
});

describe('MarkdownText.splice', () => {
  it.each<{
    readonly condition: string;
    readonly edits: readonly Edit[];
    readonly spliced: string | undefined;
    readonly text: string;
  }>([
    {
      condition: 'when a block goes first',
      edits: [
        insertAt(0, 'z'),
      ],
      spliced: 'z\n\na\n',
      text: 'a\n',
    },
    {
      condition: 'when a block goes between two',
      edits: [
        insertAt(1, 'z'),
      ],
      spliced: 'a\n\nz\n\nb\n',
      text: 'a\n\nb\n',
    },
    {
      condition: 'when a block goes after a last line that has an end of line',
      edits: [
        insertAt(1, 'z'),
      ],
      spliced: 'a\n\nz\n',
      text: 'a\n',
    },
    {
      condition: 'when a block goes after a last line that has no end of line',
      edits: [
        insertAt(1, 'z'),
      ],
      spliced: 'a\n\nz\n',
      text: 'a',
    },
    {
      condition: 'when a block goes last after a blank line further up',
      edits: [
        insertAt(2, 'z'),
      ],
      spliced: 'a\n\nb\n\nz\n',
      text: 'a\n\nb\n',
    },
    {
      condition: 'when a block goes after a blank line that holds spaces',
      edits: [
        insertAt(1, 'z'),
      ],
      spliced: 'a\n \t\nz\n',
      text: 'a\n \t\n',
    },
    {
      condition: 'when a fence goes into a file of CRLF',
      edits: [
        insertAt(1, '```\nx\n```'),
      ],
      spliced: 'a\r\n\r\n```\r\nx\r\n```\r\n\r\nb\r\n',
      text: 'a\r\n\r\nb\r\n',
    },
    {
      condition: 'when a block goes into an empty file',
      edits: [
        insertAt(0, 'z'),
      ],
      spliced: 'z\n',
      text: '',
    },
    {
      condition: 'when a block goes first after a blank line',
      edits: [
        insertAt(0, 'z'),
      ],
      spliced: '\nz\n\nb\n',
      text: '\nb\n',
    },
    {
      condition: 'when a block goes after a fence that a paragraph follows',
      edits: [
        insertAt(1, 'z'),
      ],
      spliced: '```\nx\n```\n\nz\n\nb\n',
      text: '```\nx\n```\nb\n',
    },
    {
      condition: 'when a middle block goes',
      edits: [
        removeAt(1),
      ],
      spliced: 'a\n\nc\n',
      text: 'a\n\nb\n\nc\n',
    },
    {
      condition: 'when the first block goes',
      edits: [
        removeAt(0),
      ],
      spliced: 'b\n',
      text: 'a\n\nb\n',
    },
    {
      condition: 'when the last block goes',
      edits: [
        removeAt(1),
      ],
      spliced: 'a\n',
      text: 'a\n\nb',
    },
    {
      condition: 'when the last block goes after a wrapped one',
      edits: [
        removeAt(1),
      ],
      spliced: 'a\nb\n',
      text: 'a\nb\n\nThe rules:\nthe Constitution.\n',
    },
    {
      condition: 'when the only block goes after a blank line',
      edits: [
        removeAt(0),
      ],
      spliced: '\n',
      text: '\na\n\n',
    },
    {
      condition: 'when the block that goes is absent',
      edits: [
        removeAt(1),
      ],
      spliced: undefined,
      text: 'a\n',
    },
    {
      condition: 'when a block goes into a list under a key',
      edits: [
        {
          index: 0,
          kind: EditKind.InsertItem,
          leaf: [],
          list: [
            {
              k: 'a',
            },
          ],
          value: 'z',
        },
      ],
      spliced: undefined,
      text: 'a\n',
    },
    {
      condition: 'when a block goes from a list under a key',
      edits: [
        {
          index: 0,
          kind: EditKind.RemoveItem,
          leaf: [],
          list: [
            {
              k: 'a',
            },
          ],
        },
      ],
      spliced: undefined,
      text: 'a\n',
    },
    {
      condition: 'when the item is a map',
      edits: [
        insertAt(0, new Map()),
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
  ])('should splice the edits by block $condition', ({ edits, spliced, text }) => {
    // Act
    const answer = spliceAll(MarkdownText, {
      edits,
      text,
    });

    // Assert
    expect(answer).toStrictEqual(spliced);
  });
});
