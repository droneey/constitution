import { describe, expect, it } from 'bun:test';

import { ChapterId } from '../../../shelf/value-objects';
import { buildBookId } from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import type { Setter } from '../parameter.value-object';
import { ConceptPlaces } from '../parameter.value-object';
import { ValueKind } from '../value.value-object';

const setter: Setter = {
  book: buildBookId('std'),
  chapter: ChapterId.create('python'),
  holdsIn: new Set([
    'python-file',
    'test-file',
  ]),
  value: {
    kind: ValueKind.Number,
    number: 2,
  },
};

const join = {
  decide: ({ concept, path }: { readonly concept: string; readonly path: string }) => ({
    chain: new Set<string>(),
    isMarked: concept === 'python-file' && path.endsWith('.py'),
  }),
};

describe('ConceptPlaces.listPlacesAtPath', () => {
  it.each<{
    readonly condition: string;
    readonly path: string | undefined;
    readonly places: ConceptPlaces['places'];
  }>([
    {
      condition: 'the place of one concept its setter names holds the file',
      path: 'src/a.py',
      places: new Map([
        [
          'python-file',
          new Set([
            'src/a.py',
          ]),
        ],
        [
          'test-file',
          new Set(),
        ],
      ]),
    },
    {
      condition: 'no file is read',
      path: undefined,
      places: new Map([
        [
          'python-file',
          new Set(),
        ],
        [
          'test-file',
          new Set(),
        ],
      ]),
    },
  ])(
    'should give each concept a setter names the file its place holds when $condition',
    ({ path, places }) => {
      // Act
      const found = ConceptPlaces.listPlacesAtPath(
        [
          setter,
        ],
        join,
        path,
      );

      // Assert
      expect(found).toStrictEqual(places);
    },
  );
});
