import { describe, expect, it } from 'bun:test';

import { buildFixture, readFailure, readGolden } from '../../__tests__/terrazzo.fixtures.ts';
import { createTokenConstantsPlugin } from '../token-constants.plugin.ts';

const FILENAME = 'tokens.gen.ts';

describe('createTokenConstantsPlugin', () => {
  it('should write each named dimension as a camel-case constant in px', async () => {
    // Act
    const files = await buildFixture('theme.fixtures.resolver.json', [
      createTokenConstantsPlugin({
        filename: FILENAME,
        ids: [
          'space.popup.base',
          'size.control.md',
        ],
      }),
    ]);

    // Assert
    expect(files.get(FILENAME)).toBe(await readGolden('tokens.golden.txt'));
  });

  it.each([
    {
      condition: 'a token of another type',
      tokenId: 'duration.fast',
    },
    {
      condition: 'a dimension not in px',
      tokenId: 'dimension.rem',
    },
    {
      condition: 'no token',
      tokenId: 'space.popup.none',
    },
  ])('should fail naming the id when it names $condition', async ({ tokenId }) => {
    // Act
    const failure = await readFailure(
      buildFixture('theme.fixtures.resolver.json', [
        createTokenConstantsPlugin({
          filename: FILENAME,
          ids: [
            tokenId,
          ],
        }),
      ]),
    );

    // Assert
    expect(failure).toContain(tokenId);
  });
});
