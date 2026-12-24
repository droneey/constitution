import { describe, expect, it } from 'bun:test';

import { createSiteContentFake } from '#/__tests__/content.fake';

import { Route } from '../routes/llms[.]txt';
import { requestRoute } from './server-route.fixtures';

describe('llms.txt route', () => {
  it('should serve the index of the pages', async () => {
    // Act
    const response = await requestRoute(Route);

    // Assert
    expect(await response.text()).toBe(
      await createSiteContentFake().readLlmsIndex(new AbortController().signal),
    );
  });
});
