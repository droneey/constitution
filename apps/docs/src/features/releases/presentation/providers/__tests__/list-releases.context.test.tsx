import { afterEach, describe, expect, it } from 'bun:test';

import { use } from 'react';

import { cleanup, renderHook } from '@testing-library/react';

import { ListReleasesContext } from '../list-releases.context';

afterEach(cleanup);

describe('ListReleasesContext', () => {
  it('should fail the read as a defect of the wiring when no read of the releases is provided', async () => {
    // Arrange
    const { result: listReleases } = renderHook(() => use(ListReleasesContext));

    // Act
    const read = listReleases.current(new AbortController().signal);

    // Assert
    await expect(read).rejects.toBeInstanceOf(RangeError);
  });
});
