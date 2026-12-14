import { describe, expect, it } from 'bun:test';

import { createFetchFake, UnmatchedRequestError } from './fetch.fake';
import { describeFetch } from './fetch.suite';

describeFetch('the fetch fake', () => ({
  address: new URL('https://api.github.com/repos'),
  body: '[]',
  fetch: createFetchFake({
    'https://api.github.com/repos': {
      body: '[]',
    },
  }).fetch,
}));

describe('createFetchFake', () => {
  it('should fail a request it holds no answer for, naming its address', async () => {
    // Arrange
    const { fetch } = createFetchFake({});

    // Act
    const failure = await fetch(new URL('https://api.github.com/other'), {}).catch(
      (error: unknown) => error,
    );

    // Assert
    expect(failure).toStrictEqual(new UnmatchedRequestError('https://api.github.com/other'));
  });
});
