import { describe, expect, it } from 'bun:test';

import { ConceptPlaces } from '../parameter.value-object';
import { buildNumber, buildSetter } from './parameter.fixtures';

describe('ConceptPlaces.listPlacesAtPath', () => {
  it('should give a concept a setter names no place when no file is read', () => {
    // Act
    const places = ConceptPlaces.listPlacesAtPath(
      [
        buildSetter('python', buildNumber(2), 'module'),
      ],
      {
        decide: () => ({
          chain: new Set(),
          isMarked: true,
        }),
      },
      undefined,
    );

    // Assert
    expect(places.get('module')).toStrictEqual(new Set());
  });
});
