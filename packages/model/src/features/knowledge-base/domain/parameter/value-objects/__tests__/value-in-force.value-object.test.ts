import { describe, expect, it } from 'bun:test';

import { ChapterId } from '../../../shelf/value-objects';
import {
  buildChapter,
  buildChapterIds,
  buildShelf,
} from '../../../shelf/value-objects/__tests__/shelf.fixtures';
import type { ConceptPlaces, Parameter, Setter } from '../parameter.value-object';
import type { Value } from '../value.value-object';
import { Tighten } from '../value.value-object';
import { findValuesInForce } from '../value-in-force.value-object';
import { buildBookSetter, buildNumber, buildSetter, buildText } from './parameter.fixtures';

const shelf = buildShelf({
  loop: buildChapter(
    1,
    [],
    [
      'loop',
    ],
  ),
  'web-low': buildChapter(
    0,
    [],
    [
      'web',
    ],
  ),
});

const concepts: ConceptPlaces = {
  homes: new Map(
    Object.entries({
      'py-file': ChapterId.create('python'),
      'test-file': ChapterId.create('core'),
    }),
  ),
  places: new Map(
    Object.entries({
      'py-file': new Set([
        'c.py',
      ]),
      'test-file': new Set([
        'a.test.ts',
      ]),
    }),
  ),
};

const maxLength: Parameter = {
  fallback: buildNumber(4),
  tighten: Tighten.Lower,
};

const factoryWord: Parameter = {
  fallback: buildText('create'),
  tighten: Tighten.Unordered,
};

describe('findValuesInForce', () => {
  it.each<{
    condition: string;
    conditions: ReadonlySet<ChapterId>;
    declared: ReadonlySet<ChapterId>;
    inForce: readonly Value[];
    parameter: Parameter;
    path?: string;
    setters: readonly Setter[];
  }>([
    {
      condition: 'an ordered setter the unit declares tightens the default',
      conditions: buildChapterIds('typescript'),
      declared: buildChapterIds('typescript'),
      inForce: [
        buildNumber(2),
      ],
      parameter: maxLength,
      setters: [
        buildSetter('typescript', buildNumber(2)),
      ],
    },
    {
      condition: 'an ordered setter would loosen the default',
      conditions: buildChapterIds('typescript'),
      declared: buildChapterIds('typescript'),
      inForce: [
        buildNumber(4),
      ],
      parameter: maxLength,
      setters: [
        buildSetter('typescript', buildNumber(9)),
      ],
    },
    {
      condition: 'the unit does not declare the setter’s chapter',
      conditions: buildChapterIds('typescript'),
      declared: buildChapterIds('typescript'),
      inForce: [
        buildNumber(4),
      ],
      parameter: maxLength,
      setters: [
        buildSetter('python', buildNumber(2)),
      ],
    },
    {
      condition: 'read for a file that the setter’s place holds',
      conditions: buildChapterIds('typescript'),
      declared: buildChapterIds('typescript', 'python'),
      inForce: [
        buildNumber(2),
      ],
      parameter: maxLength,
      path: 'c.py',
      setters: [
        buildSetter('python', buildNumber(2), 'py-file'),
      ],
    },
    {
      condition: 'read for a file outside the setter’s place',
      conditions: buildChapterIds('typescript'),
      declared: buildChapterIds('typescript', 'python'),
      inForce: [
        buildNumber(4),
      ],
      parameter: maxLength,
      path: 'a.test.ts',
      setters: [
        buildSetter('python', buildNumber(2), 'py-file'),
      ],
    },
    {
      condition: 'read for a file that only one of the setter’s places holds',
      conditions: buildChapterIds('typescript'),
      declared: buildChapterIds('typescript', 'python'),
      inForce: [
        buildNumber(2),
      ],
      parameter: maxLength,
      path: 'c.py',
      setters: [
        buildSetter('python', buildNumber(2), 'test-file', 'py-file'),
      ],
    },
    {
      condition: 'read for a file, the setter’s place names a concept no marker places',
      conditions: buildChapterIds('typescript'),
      declared: buildChapterIds('typescript', 'python'),
      inForce: [
        buildNumber(4),
      ],
      parameter: maxLength,
      path: 'c.py',
      setters: [
        buildSetter('python', buildNumber(2), 'nothing'),
      ],
    },
    {
      condition:
        'read for no file, the setter’s place names a concept of core and one of a chapter the reader holds',
      conditions: buildChapterIds('python'),
      declared: buildChapterIds('python', 'web'),
      inForce: [
        buildNumber(3),
      ],
      parameter: maxLength,
      setters: [
        buildSetter('web', buildNumber(3), 'test-file', 'py-file'),
      ],
    },
    {
      condition: 'read for no file, the setter’s place names only core’s concepts and unknown ones',
      conditions: buildChapterIds('typescript'),
      declared: buildChapterIds('typescript', 'web'),
      inForce: [
        buildNumber(4),
      ],
      parameter: maxLength,
      setters: [
        buildSetter('web', buildNumber(3), 'test-file', 'nothing'),
      ],
    },
    {
      condition: 'an ordered parameter meets only values of another type',
      conditions: buildChapterIds('typescript'),
      declared: buildChapterIds('typescript'),
      inForce: [],
      parameter: {
        fallback: undefined,
        tighten: Tighten.Lower,
      },
      setters: [
        buildSetter('typescript', buildText('x')),
      ],
    },
    {
      condition: 'an unordered setter of a later layer meets one of an earlier layer',
      conditions: buildChapterIds('typescript', 'web'),
      declared: buildChapterIds('typescript', 'web'),
      inForce: [
        buildText('build'),
      ],
      parameter: factoryWord,
      setters: [
        buildSetter('web', buildText('make')),
        buildSetter('typescript', buildText('build')),
      ],
    },
    {
      condition: 'an unordered setter of a deeper folder meets its declared parent’s',
      conditions: buildChapterIds('web', 'web-http'),
      declared: buildChapterIds('web', 'web-http'),
      inForce: [
        buildText('new'),
      ],
      parameter: factoryWord,
      setters: [
        buildSetter('web', buildText('make')),
        buildSetter('web-http', buildText('new')),
      ],
    },
    {
      condition: 'an unordered setter of a deeper folder of an earlier layer meets its parent’s',
      conditions: buildChapterIds('web', 'web-low'),
      declared: buildChapterIds('web', 'web-low'),
      inForce: [
        buildText('make'),
      ],
      parameter: factoryWord,
      setters: [
        buildSetter('web', buildText('make')),
        buildSetter('web-low', buildText('new')),
      ],
    },
    {
      condition: 'an unordered setter lies in a folder that is its own parent',
      conditions: buildChapterIds('loop'),
      declared: buildChapterIds('loop'),
      inForce: [
        buildText('make'),
      ],
      parameter: factoryWord,
      setters: [
        buildSetter('loop', buildText('make')),
      ],
    },
    {
      condition: 'a book’s setter meets one of a book it requires',
      conditions: buildChapterIds('typescript', 'web'),
      declared: buildChapterIds('typescript', 'web'),
      inForce: [
        buildText('make'),
      ],
      parameter: factoryWord,
      setters: [
        buildBookSetter('acme', 'web', buildText('make')),
        buildSetter('typescript', buildText('build')),
      ],
    },
    {
      condition: 'nothing ranks two unordered setters',
      conditions: buildChapterIds('typescript', 'python'),
      declared: buildChapterIds('typescript', 'python'),
      inForce: [
        buildText('a'),
        buildText('b'),
      ],
      parameter: factoryWord,
      setters: [
        buildSetter('typescript', buildText('a')),
        buildSetter('python', buildText('b')),
      ],
    },
    {
      condition: 'two setters nothing ranks give one value',
      conditions: buildChapterIds('typescript', 'python'),
      declared: buildChapterIds('typescript', 'python'),
      inForce: [
        buildText('a'),
      ],
      parameter: factoryWord,
      setters: [
        buildSetter('typescript', buildText('a')),
        buildSetter('python', buildText('a')),
      ],
    },
    {
      condition: 'nothing sets the value',
      conditions: buildChapterIds('typescript'),
      declared: buildChapterIds('typescript'),
      inForce: [
        buildText('create'),
      ],
      parameter: factoryWord,
      setters: [],
    },
    {
      condition: 'nothing sets a value whose default is null',
      conditions: buildChapterIds('typescript'),
      declared: buildChapterIds('typescript'),
      inForce: [],
      parameter: {
        fallback: undefined,
        tighten: Tighten.Unordered,
      },
      setters: [],
    },
  ])(
    'should give the value in force when $condition',
    ({ conditions, declared, inForce, parameter, path, setters }) => {
      // Act
      const values = findValuesInForce(shelf, {
        concepts,
        conditions,
        declared,
        parameter,
        path,
        setters,
      });

      // Assert
      expect(values).toStrictEqual(inForce);
    },
  );
});
