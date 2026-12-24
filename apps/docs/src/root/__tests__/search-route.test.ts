import { describe, expect, it } from 'bun:test';

import { Route } from '../routes/api/search';
import { requestRoute } from './server-route.fixtures';

describe('search route', () => {
  it('should serve the search index as JSON', async () => {
    // Act
    const response = await requestRoute(Route);

    // Assert
    expect([
      response.headers.get('Content-Type'),
      await response.json(),
    ]).toStrictEqual([
      'application/json',
      {
        type: 'advanced',
      },
    ]);
  });
});
