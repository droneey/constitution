import { afterEach, describe, expect, it } from 'bun:test';

import { use } from 'react';

import { cleanup, renderHook } from '@testing-library/react';

import { MdxBodiesContext } from '../mdx-bodies.context';
import { ReadNavigationContext } from '../read-navigation.context';

afterEach(cleanup);

describe('content providers', () => {
  it('should fail the read of the navigation as a defect when no read is provided', async () => {
    // Arrange
    const { result: readNavigation } = renderHook(() => use(ReadNavigationContext));

    // Act
    const failure = await readNavigation
      .current(new AbortController().signal)
      .catch((error) => error);

    // Assert
    expect(failure).toStrictEqual(new RangeError('no read of the navigation is provided'));
  });

  it('should fail the load of a body as a defect when no bodies are provided', async () => {
    // Arrange
    const { result: mdxBodies } = renderHook(() => use(MdxBodiesContext));

    // Act
    const failure = await mdxBodies.current
      .load('guide', 'guides/write-a-book.md')
      .catch((error) => error);

    // Assert
    expect(failure).toStrictEqual(new RangeError('no compiled bodies are provided'));
  });
});
