import { describe, expect, it } from 'bun:test';

import type { BookFiles } from '../../../../../domain/book/value-objects';
import type { Binding } from '../../../../../domain/declaration/value-objects';
import { buildNumber } from '../../../../../domain/parameter/value-objects/__tests__/parameter.fixtures';
import { Level } from '../../../../../domain/rule/value-objects';
import {
  buildBook,
  buildBookAt,
  buildDeclaration,
  fakeLibrary,
} from '../../../__tests__/books.fixtures';
import { createListBoundRules } from '../list-bound-rules.use-case';

const listBoundRules = createListBoundRules(fakeLibrary.ports);

const buildMaxLines = (lines: number): Binding['values'] => [
  {
    parameter: 'std/max-lines',
    value: buildNumber(lines),
  },
];

const pythonBinding = {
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
  values: buildMaxLines(50),
};

const library = [
  buildBook('corp'),
  buildBook('std'),
];

describe('createListBoundRules', () => {
  it('should bind nothing when the declaration gives no record', () => {
    // Act
    const binding = listBoundRules({
      declaration: buildDeclaration('bad'),
      library,
    });

    // Assert
    expect(binding).toStrictEqual({
      rules: [],
      targetsUnbound: [],
      tightens: [],
      values: [],
    });
  });

  it.each<{
    readonly bound: Pick<Binding, 'rules' | 'values'>;
    readonly condition: string;
    readonly declaration: string;
    readonly books: readonly BookFiles[];
  }>([
    {
      books: library,
      bound: pythonBinding,
      condition:
        'it lists slices of a book of the library and the chapter that sets the strictest value',
      declaration: 'python',
    },
    {
      books: [
        buildBookAt('corp'),
        buildBookAt('std'),
      ],
      bound: pythonBinding,
      condition: 'it names its books by the paths they were found at, as one that names them by id',
      declaration: 'python-at',
    },
    {
      books: library,
      bound: {
        rules: [],
        values: buildMaxLines(80),
      },
      condition: 'it lists only the book that sets a value',
      declaration: 'bare',
    },
    {
      books: [
        buildBook('corp'),
      ],
      bound: {
        rules: [],
        values: [],
      },
      condition: 'the library lacks the books it lists',
      declaration: 'python',
    },
  ])(
    'should list the rules and values that bind in the unit when $condition',
    ({ books, bound, declaration }) => {
      // Act
      const binding = listBoundRules({
        declaration: buildDeclaration(declaration),
        library: books,
      });

      // Assert
      expect(binding).toStrictEqual({
        ...bound,
        targetsUnbound: [],
        tightens: [],
      });
    },
  );
});
