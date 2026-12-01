import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import type { Edit } from '../../../shared/value-objects';
import { EditKind } from '../../../shared/value-objects';
import { ParseStatus, RenderStatus } from '..';
import type { Rendered } from '../file-text.value-object';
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
  it.each<{
    readonly condition: string;
    readonly rendered: Rendered;
    readonly tree: YamlValue;
  }>([
    {
      condition: 'when the tree is a text',
      rendered: {
        status: RenderStatus.Rendered,
        text: 'a',
      },
      tree: 'a',
    },
    {
      condition: 'when the tree is a map',
      rendered: {
        status: RenderStatus.Unrendered,
      },
      tree: new Map(),
    },
  ])('should write the text $condition', ({ rendered, tree }) => {
    // Act
    const written = WholeText.render(tree);

    // Assert
    expect(written).toStrictEqual(rendered);
  });
});

describe('WholeText.splice', () => {
  it.each<{
    readonly condition: string;
    readonly edits: readonly Edit[];
    readonly spliced: string | undefined;
  }>([
    {
      condition: 'when the whole text is set',
      edits: [
        {
          kind: EditKind.Set,
          path: [],
          value: 'b',
        },
      ],
      spliced: 'b',
    },
    {
      condition: 'when the whole text is removed',
      edits: [
        {
          kind: EditKind.Remove,
          path: [],
        },
      ],
      spliced: '',
    },
    {
      condition: 'when a map is set',
      edits: [
        {
          kind: EditKind.Set,
          path: [],
          value: new Map(),
        },
      ],
      spliced: undefined,
    },
    {
      condition: 'when a text is set at a key',
      edits: [
        {
          kind: EditKind.Set,
          path: [
            {
              k: 'a',
            },
          ],
          value: 'b',
        },
      ],
      spliced: undefined,
    },
    {
      condition: 'when an item is inserted',
      edits: [
        {
          index: 0,
          kind: EditKind.InsertItem,
          leaf: [],
          list: [],
          value: 'b',
        },
      ],
      spliced: undefined,
    },
    {
      condition: 'when a key is removed',
      edits: [
        {
          kind: EditKind.Remove,
          path: [
            {
              k: 'a',
            },
          ],
        },
        {
          kind: EditKind.Remove,
          path: [],
        },
      ],
      spliced: undefined,
    },
  ])('should splice the edits $condition', ({ edits, spliced }) => {
    // Act
    const answer = spliceAll(WholeText, {
      edits,
      text: 'a',
    });

    // Assert
    expect(answer).toStrictEqual(spliced);
  });
});
