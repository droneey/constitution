import { describe, expect, it } from 'bun:test';

import { selectNamedVariables } from '../named-variables.utils.ts';

describe('selectNamedVariables', () => {
  it('should keep only the variables of the names when the environment lacks one', () => {
    // Act
    const named = selectNamedVariables({
      environment: {
        path: '/usr/bin',
      },
      names: [
        'home',
        'path',
      ],
    });

    // Assert
    expect(named).toStrictEqual({
      path: '/usr/bin',
    });
  });
});
