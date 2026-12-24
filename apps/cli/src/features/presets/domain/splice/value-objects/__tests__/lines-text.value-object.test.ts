import { describe, expect, it } from 'bun:test';

import type { Edit } from '../../../shared/value-objects';
import {
  insertItemAt,
  removeAt,
  removeItemAt,
  setAt,
} from '../../../shared/value-objects/__tests__/edit.fixtures';
import { readAt } from '../../../shared/value-objects/__tests__/leaf-path.fixtures';
import { readTree } from '../../../shared/value-objects/__tests__/tree.fixtures';
import { ParseStatus, RenderStatus, SpliceStatus } from '..';
import { LinesText } from '../lines-text.value-object';
import { spliceAll } from './splice.fixtures';

describe('LinesText.parse', () => {
  it.each([
    {
      condition: 'when each line ends in an end of line',
      lines: "['# c', '', a]",
      text: '# c\r\n\r\na\r\n',
    },
    {
      condition: 'when the last line has none',
      lines: '[a, b]',
      text: 'a\nb',
    },
    {
      condition: 'when the file is empty',
      lines: '[]',
      text: '',
    },
    {
      condition: 'when a line only opens like the marker of a merge',
      lines: "[<, '=', '>', '|', a <<<<<<<]",
      text: '<\n=\n>\n|\na <<<<<<<\n',
    },
  ])('should read each line as an item $condition', ({ lines, text }) => {
    // Act
    const parsed = LinesText.parse(text);

    // Assert
    expect(parsed).toStrictEqual({
      status: ParseStatus.Parsed,
      tree: readTree(lines),
    });
  });

  it.each([
    '=======\n',
    '||||||| base\n',
    '<<<<<<< HEAD\n',
    '>>>>>>> b\n',
  ])('should read no tree when a line is the marker of a merge %j', (text) => {
    // Act
    const parsed = LinesText.parse(text);

    // Assert
    expect(parsed).toStrictEqual({
      status: ParseStatus.Unparsed,
    });
  });
});

describe('LinesText.render', () => {
  it('should write one item per line when every item is a scalar', () => {
    // Act
    const rendered = LinesText.render(readTree('[a, 1, true]'));

    // Assert
    expect(rendered).toStrictEqual({
      status: RenderStatus.Rendered,
      text: 'a\n1\ntrue\n',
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
    const rendered = LinesText.render(readTree(tree));

    // Assert
    expect(rendered).toStrictEqual({
      status: RenderStatus.Unrendered,
    });
  });
});

describe('LinesText.spliceEdit', () => {
  it.each<{
    readonly condition: string;
    readonly edit: Edit;
    readonly spliced: string;
    readonly text: string;
  }>([
    {
      condition: 'when an item goes first',
      edit: insertItemAt([], 0, 'z'),
      spliced: 'z\r\na\r\nb\r\n',
      text: 'a\r\nb\r\n',
    },
    {
      condition: 'when an item goes into a file whose last line has no end of line',
      edit: insertItemAt([], 2, 'c'),
      spliced: 'a\r\nb\r\nc\r\n',
      text: 'a\r\nb',
    },
    {
      condition: 'when an item goes before a last line that has no end of line',
      edit: insertItemAt([], 0, 'z'),
      spliced: 'z\na',
      text: 'a',
    },
    {
      condition: 'when an item goes after a last line that has an end of line',
      edit: insertItemAt([], 1, 'b'),
      spliced: 'a\nb\n',
      text: 'a\n',
    },
    {
      condition: 'when an item goes into an empty file',
      edit: insertItemAt([], 0, 'a'),
      spliced: 'a\n',
      text: '',
    },
    {
      condition: 'when the last item is removed',
      edit: removeItemAt([], 1),
      spliced: 'a\r\n',
      text: 'a\r\nb\r\n',
    },
    {
      condition: 'when the last item is removed and has no end of line',
      edit: removeItemAt([], 1),
      spliced: 'a',
      text: 'a\nb',
    },
    {
      condition: 'when a middle item is removed from a file whose last line has no end of line',
      edit: removeItemAt([], 1),
      spliced: 'a\nc',
      text: 'a\nb\nc',
    },
    {
      condition: 'when the only item is removed',
      edit: removeItemAt([], 0),
      spliced: '',
      text: 'a\n',
    },
    {
      condition: 'when the only item is removed and has no end of line',
      edit: removeItemAt([], 0),
      spliced: '',
      text: 'a',
    },
  ])('should splice the edit by line $condition', ({ edit, spliced, text }) => {
    // Act
    const answer = spliceAll(LinesText, {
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
      condition: 'when an item goes into a list under a key',
      edit: insertItemAt(readAt('a'), 0, 'z'),
    },
    {
      condition: 'when an item is removed from a list under a key',
      edit: removeItemAt(readAt('a'), 0),
    },
    {
      condition: 'when the item to remove is absent',
      edit: removeItemAt([], 3),
    },
    {
      condition: 'when the item is a map',
      edit: insertItemAt([], 0, new Map()),
    },
    {
      condition: 'when a key is set',
      edit: setAt([], []),
    },
    {
      condition: 'when a key is removed',
      edit: removeAt([]),
    },
  ])('should refuse the edit $condition', ({ edit }) => {
    // Act
    const answer = LinesText.spliceEdit({
      edit,
      text: 'a\n',
    });

    // Assert
    expect(answer).toStrictEqual({
      status: SpliceStatus.Refused,
    });
  });
});
