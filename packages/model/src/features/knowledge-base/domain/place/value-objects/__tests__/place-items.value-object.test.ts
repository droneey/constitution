import { describe, expect, it } from 'bun:test';

import { mapOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import type { YamlValue } from '../../../document/value-objects';
import { writeVariable } from '../../../document/value-objects';
import { drawYamlValue } from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import { findCounterexamples, propertySeed } from '../../../shared/utils/__tests__/draws.fixtures';
import type { RegexPlace } from '../place-items.value-object';
import { readRegexPlace } from '../place-items.value-object';

describe('readRegexPlace', () => {
  it.each<{
    readonly condition: string;
    readonly place: RegexPlace | undefined;
    readonly raw: YamlValue;
  }>([
    {
      condition: 'it is a concept',
      place: [
        [
          'layer',
        ],
      ],
      raw: writeVariable('marker.layer'),
    },
    {
      condition: 'it is a whole and its part',
      place: [
        [
          'feature',
          'layer',
        ],
      ],
      raw: `${writeVariable('marker.feature')}/${writeVariable('marker.layer')}`,
    },
    {
      condition: 'it is a list of items',
      place: [
        [
          'layer',
        ],
        [
          'base/feature',
        ],
      ],
      raw: [
        writeVariable('marker.layer'),
        writeVariable('marker.base/feature'),
      ],
    },
    {
      condition: 'it is a list with an item no mark writes',
      place: undefined,
      raw: [
        writeVariable('marker.layer'),
        'layer',
      ],
    },
    {
      condition: 'it is a list in a list',
      place: undefined,
      raw: [
        [
          writeVariable('marker.layer'),
        ],
      ],
    },
    {
      condition: 'it is an empty list',
      place: undefined,
      raw: [],
    },
    {
      condition: 'it is a number',
      place: undefined,
      raw: 3,
    },
    {
      condition: 'it is the same instance of a concept',
      place: {
        of: 'feature',
      },
      raw: mapOf({
        instance: '$2',
        of: writeVariable('marker.feature'),
      }),
    },
    {
      condition: 'it is a map naming another instance',
      place: undefined,
      raw: mapOf({
        instance: '$1',
        of: writeVariable('marker.feature'),
      }),
    },
    {
      condition: 'it is a map with another key',
      place: undefined,
      raw: mapOf({
        instance: '$2',
        of: writeVariable('marker.feature'),
        more: 'x',
      }),
    },
    {
      condition: 'it is a map of a whole and its part',
      place: undefined,
      raw: mapOf({
        instance: '$2',
        of: `${writeVariable('marker.feature')}/${writeVariable('marker.layer')}`,
      }),
    },
    {
      condition: 'it is a map of no mark',
      place: undefined,
      raw: mapOf({
        instance: '$2',
        of: 'feature',
      }),
    },
  ])('should read the place the value writes when $condition', ({ place, raw }) => {
    // Act
    const read = readRegexPlace(raw);

    // Assert
    expect(read).toStrictEqual(place);
  });
});

const checkIsPlaceOrNone = (raw: YamlValue): boolean => {
  const place = readRegexPlace(raw);

  return place === undefined || (Array.isArray(place) ? place.length > 0 : 'of' in place);
};

describe('readRegexPlace, for any YAML value', () => {
  it(`should read a place of at least one item, a same-instance place, or none (seed ${propertySeed})`, () => {
    // Act
    const counterexamples = findCounterexamples(drawYamlValue, checkIsPlaceOrNone);

    // Assert
    expect(counterexamples).toStrictEqual([]);
  });
});
