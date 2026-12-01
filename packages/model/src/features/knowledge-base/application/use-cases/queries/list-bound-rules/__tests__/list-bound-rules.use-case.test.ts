import { describe, expect, it } from 'bun:test';

import type { BookFiles } from '../../../../../domain/book/value-objects';
import { Binding } from '../../../../../domain/declaration/value-objects';
import { ValueKind } from '../../../../../domain/parameter/value-objects';
import { Level } from '../../../../../domain/rule/value-objects';
import {
  buildBook,
  buildBookAt,
  buildDeclaration,
  fakeLibrary,
} from '../../../__tests__/books.fixtures';
import { createListBoundRules } from '../list-bound-rules.use-case';

const listBoundRules = createListBoundRules(fakeLibrary.ports);

describe('createListBoundRules', () => {
  it('should bind nothing when the declaration gives no record', () => {
    // Act
    const binding = listBoundRules({
      declaration: buildDeclaration('bad'),
      library: [
        buildBook('corp'),
        buildBook('std'),
      ],
    });

    // Assert
    expect(binding).toBe(Binding.none);
  });

  it.each<{
    readonly binding: Binding;
    readonly condition: string;
    readonly declaration: string;
    readonly library: readonly BookFiles[];
  }>([
    {
      binding: {
        rules: [
          {
            level: Level.Must,
            rule: 'std/keep-short',
          },
          {
            level: Level.Should,
            rule: 'std/keep-named',
          },
          {
            level: Level.Must,
            rule: 'std/keep-retrying',
          },
        ],
        targetsUnbound: [],
        tightens: [],
        values: [
          {
            parameter: 'std/max-lines',
            value: {
              kind: ValueKind.Number,
              number: 50,
            },
          },
        ],
      },
      condition:
        'when it lists slices of a book of the library and the chapter that sets the strictest value',
      declaration: 'python',
      library: [
        buildBook('corp'),
        buildBook('std'),
      ],
    },
    {
      binding: {
        rules: [],
        targetsUnbound: [],
        tightens: [],
        values: [
          {
            parameter: 'std/max-lines',
            value: {
              kind: ValueKind.Number,
              number: 80,
            },
          },
        ],
      },
      condition: 'when it lists only the book that sets a value',
      declaration: 'bare',
      library: [
        buildBook('corp'),
        buildBook('std'),
      ],
    },
    {
      binding: {
        rules: [],
        targetsUnbound: [],
        tightens: [],
        values: [],
      },
      condition: 'when the library lacks the books it lists',
      declaration: 'python',
      library: [
        buildBook('corp'),
      ],
    },
  ])(
    'should list the rules and values that bind in the unit $condition',
    ({ binding, declaration, library }) => {
      // Act
      const bound = listBoundRules({
        declaration: buildDeclaration(declaration),
        library,
      });

      // Assert
      expect(bound).toStrictEqual(binding);
    },
  );

  it('should bind in a unit that names its books by the paths they were found at as in one that names them by id', () => {
    // Act
    const bound = listBoundRules({
      declaration: buildDeclaration('python-at'),
      library: [
        buildBookAt('corp', './node_modules/corp'),
        buildBookAt('std', './node_modules/std'),
      ],
    });

    // Assert
    expect(bound).toStrictEqual(
      listBoundRules({
        declaration: buildDeclaration('python'),
        library: [
          buildBook('corp'),
          buildBook('std'),
        ],
      }),
    );
  });
});
