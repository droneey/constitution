import { describe, expect, it } from 'bun:test';

import type { Edit } from '../../../shared/value-objects';
import {
  insertItemAt,
  removeAt,
  setAt,
} from '../../../shared/value-objects/__tests__/edit.fixtures';
import { readAt } from '../../../shared/value-objects/__tests__/leaf-path.fixtures';
import { ParseStatus, RenderStatus, SpliceStatus } from '..';
import { WholeText } from '../whole-text.value-object';
import { spliceAll } from './splice.fixtures';

describe('WholeText.parse', () => {
  it('should read the text as itself when it is read', () => {
    // Act
    const parsed = WholeText.parse('a\n');

    // Assert
    expect(parsed).toStrictEqual({
      status: ParseStatus.Parsed,
      tree: 'a\n',
    });
  });
});

describe('WholeText.render', () => {
  it('should write the text when the tree is a text', () => {
    // Act
    const rendered = WholeText.render('a');

    // Assert
    expect(rendered).toStrictEqual({
      status: RenderStatus.Rendered,
      text: 'a',
    });
  });

  it('should write no file when the tree is a map', () => {
    // Act
    const rendered = WholeText.render(new Map());

    // Assert
    expect(rendered).toStrictEqual({
      status: RenderStatus.Unrendered,
    });
  });
});

describe('WholeText.spliceEdit', () => {
  it.each<{
    readonly condition: string;
    readonly edit: Edit;
    readonly spliced: string;
  }>([
    {
      condition: 'when the whole text is set',
      edit: setAt([], 'b'),
      spliced: 'b',
    },
    {
      condition: 'when the whole text is removed',
      edit: removeAt([]),
      spliced: '',
    },
  ])('should splice the edit $condition', ({ edit, spliced }) => {
    // Act
    const answer = spliceAll(WholeText, {
      edits: [
        edit,
      ],
      text: 'a',
    });

    // Assert
    expect(answer).toBe(spliced);
  });

  it.each<{
    readonly condition: string;
    readonly edit: Edit;
  }>([
    {
      condition: 'when a map is set',
      edit: setAt([], new Map()),
    },
    {
      condition: 'when a text is set at a key',
      edit: setAt(readAt('a'), 'b'),
    },
    {
      condition: 'when an item is inserted',
      edit: insertItemAt([], 0, 'b'),
    },
    {
      condition: 'when a key is removed',
      edit: removeAt(readAt('a')),
    },
  ])('should refuse the edit $condition', ({ edit }) => {
    // Act
    const answer = WholeText.spliceEdit({
      edit,
      text: 'a',
    });

    // Assert
    expect(answer).toStrictEqual({
      status: SpliceStatus.Refused,
    });
  });
});
