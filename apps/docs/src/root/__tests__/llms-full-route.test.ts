import { describe, expect, it } from 'bun:test';

import { createSiteContentFake } from '#/__tests__/content.fake';

import { Route } from '../routes/llms-full[.]txt';
import { requestRoute } from './server-route.fixtures';

describe('llms-full.txt route', () => {
  it('should serve the text of every page', async () => {
    // Act
    const response = await requestRoute(Route);

    // Assert
    expect(await response.text()).toBe(
      await createSiteContentFake().readLlmsText(new AbortController().signal),
    );
  });
});
