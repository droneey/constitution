import { describe, expect, it } from 'bun:test';

import { createTerrazzoConfig } from '../index.ts';
import { buildConfig } from './terrazzo.fixtures.ts';

describe('createTerrazzoConfig', () => {
  it("should write the design tokens' terminal theme into its folder", async () => {
    // Act
    const files = await buildConfig(
      createTerrazzoConfig({
        constantsDir: 'constants/',
        outDir: new URL('file:///kit/'),
      }),
    );

    // Assert
    expect([
      ...files.keys(),
    ]).toStrictEqual([
      'constants/theme.gen.ts',
    ]);
  });
});
