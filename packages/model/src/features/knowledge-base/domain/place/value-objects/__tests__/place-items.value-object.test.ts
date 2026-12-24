import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import type { YamlValue } from '../../../document/value-objects';
import {
  readYaml,
  yamlValues,
} from '../../../document/value-objects/__tests__/yaml-value.fixtures';
import type { RegexPlace } from '../place-items.value-object';
import { readRegexPlace } from '../place-items.value-object';

describe('readRegexPlace', () => {
  it.each<{
    readonly condition: string;
    readonly place: RegexPlace;
    readonly text: string;
  }>([
    {
      condition: 'a concept',
      place: [
        [
          'layer',
        ],
      ],
      text: `\${marker.layer}`,
    },
    {
      condition: 'a list of a whole and its part, and a concept of another book',
      place: [
        [
          'feature',
          'layer',
        ],
        [
          'base/feature',
        ],
      ],
      text: `["\${marker.feature}/\${marker.layer}", "\${marker.base/feature}"]`,
    },
  ])('should read the place a value writes when it is $condition', ({ place, text }) => {
    // Act
    const read = readRegexPlace(readYaml(text));

    // Assert
    expect(read).toStrictEqual(place);
  });

  it.each([
    {
      condition: 'a list with an item no mark writes',
      text: `["\${marker.layer}", layer]`,
    },
    {
      condition: 'a list in a list',
      text: `[["\${marker.layer}"]]`,
    },
    {
      condition: 'an empty list',
      text: '[]',
    },
    {
      condition: 'a number',
      text: '3',
    },
    {
      condition: 'a map',
      text: `{ instance: $1, of: "\${marker.feature}" }`,
    },
  ])('should read no place when the value is $condition', ({ text }) => {
    // Act
    const read = readRegexPlace(readYaml(text));

    // Assert
    expect(read).toBeUndefined();
  });
});

const checkIsPlaceOrNone = (raw: YamlValue): boolean => {
  const place = readRegexPlace(raw);

  return place === undefined || place.length > 0;
};

describe('readRegexPlace, for any YAML value', () => {
  it('should read a place of at least one item or none', () => {
    // Act
    const asserting = () => fc.assert(fc.property(yamlValues, checkIsPlaceOrNone));

    // Assert
    expect(asserting).not.toThrow();
  });
});
