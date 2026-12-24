import { describe, expect, it } from 'bun:test';

import type { Edit } from '../../../shared/value-objects';
import {
  insertItemAt,
  removeItemAt,
  setAt,
} from '../../../shared/value-objects/__tests__/edit.fixtures';
import { readAt } from '../../../shared/value-objects/__tests__/leaf-path.fixtures';
import { readTree } from '../../../shared/value-objects/__tests__/tree.fixtures';
import { ParseStatus, RenderStatus, SpliceStatus } from '..';
import { MarkdownText } from '../markdown-text.value-object';
import { spliceAll } from './splice.fixtures';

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
  it('should write one block per item when every item is a scalar', () => {
    // Act
    const rendered = MarkdownText.render([
      '@PROJECT.md',
      '```\na\n```',
      1,
      true,
    ]);

    // Assert
    expect(rendered).toStrictEqual({
      status: RenderStatus.Rendered,
      text: '@PROJECT.md\n\n```\na\n```\n\n1\n\ntrue\n',
    });
  });

  it.each([
    {
      condition: 'when an item is a map',
      tree: '[a, {}]',
    },
    {
      condition: 'when the tree is a map',
      tree: '{}',
    },
  ])('should write no file $condition', ({ tree }) => {
    // Act
    const rendered = MarkdownText.render(readTree(tree));

    // Assert
    expect(rendered).toStrictEqual({
      status: RenderStatus.Unrendered,
    });
  });
});

describe('MarkdownText.spliceEdit', () => {
  it.each<{
    readonly condition: string;
    readonly edit: Edit;
    readonly spliced: string;
    readonly text: string;
  }>([
    {
      condition: 'when a block goes first',
      edit: insertItemAt([], 0, 'z'),
      spliced: 'z\n\na\n',
      text: 'a\n',
    },
    {
      condition: 'when a block goes between two',
      edit: insertItemAt([], 1, 'z'),
      spliced: 'a\n\nz\n\nb\n',
      text: 'a\n\nb\n',
    },
    {
      condition: 'when a block goes after a last line that has an end of line',
      edit: insertItemAt([], 1, 'z'),
      spliced: 'a\n\nz\n',
      text: 'a\n',
    },
    {
      condition: 'when a block goes after a last line that has no end of line',
      edit: insertItemAt([], 1, 'z'),
      spliced: 'a\n\nz\n',
      text: 'a',
    },
    {
      condition: 'when a block goes last after a blank line further up',
      edit: insertItemAt([], 2, 'z'),
      spliced: 'a\n\nb\n\nz\n',
      text: 'a\n\nb\n',
    },
    {
      condition: 'when a block goes after a blank line that holds spaces',
      edit: insertItemAt([], 1, 'z'),
      spliced: 'a\n \t\nz\n',
      text: 'a\n \t\n',
    },
    {
      condition: 'when a fence goes into a file of CRLF',
      edit: insertItemAt([], 1, '```\nx\n```'),
      spliced: 'a\r\n\r\n```\r\nx\r\n```\r\n\r\nb\r\n',
      text: 'a\r\n\r\nb\r\n',
    },
    {
      condition: 'when a block goes into an empty file',
      edit: insertItemAt([], 0, 'z'),
      spliced: 'z\n',
      text: '',
    },
    {
      condition: 'when a block goes first after a blank line',
      edit: insertItemAt([], 0, 'z'),
      spliced: '\nz\n\nb\n',
      text: '\nb\n',
    },
    {
      condition: 'when a block goes after a fence that a paragraph follows',
      edit: insertItemAt([], 1, 'z'),
      spliced: '```\nx\n```\n\nz\n\nb\n',
      text: '```\nx\n```\nb\n',
    },
    {
      condition: 'when a middle block goes',
      edit: removeItemAt([], 1),
      spliced: 'a\n\nc\n',
      text: 'a\n\nb\n\nc\n',
    },
    {
      condition: 'when the first block goes',
      edit: removeItemAt([], 0),
      spliced: 'b\n',
      text: 'a\n\nb\n',
    },
    {
      condition: 'when the last block goes',
      edit: removeItemAt([], 1),
      spliced: 'a\n',
      text: 'a\n\nb',
    },
    {
      condition: 'when the last block goes after a wrapped one',
      edit: removeItemAt([], 1),
      spliced: 'a\nb\n',
      text: 'a\nb\n\nThe rules:\nthe Constitution.\n',
    },
    {
      condition: 'when the only block goes after a blank line',
      edit: removeItemAt([], 0),
      spliced: '\n',
      text: '\na\n\n',
    },
  ])('should splice the edit by block $condition', ({ edit, spliced, text }) => {
    // Act
    const answer = spliceAll(MarkdownText, {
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
  }>([
    {
      condition: 'when the block to remove is absent',
      edit: removeItemAt([], 1),
    },
    {
      condition: 'when a block goes into a list under a key',
      edit: insertItemAt(readAt('a'), 0, 'z'),
    },
    {
      condition: 'when a block is removed from a list under a key',
      edit: removeItemAt(readAt('a'), 0),
    },
    {
      condition: 'when the item is a map',
      edit: insertItemAt([], 0, new Map()),
    },
    {
      condition: 'when a key is set',
      edit: setAt([], []),
    },
  ])('should refuse the edit $condition', ({ edit }) => {
    // Act
    const answer = MarkdownText.spliceEdit({
      edit,
      text: 'a\n',
    });

    // Assert
    expect(answer).toStrictEqual({
      status: SpliceStatus.Refused,
    });
  });
});
