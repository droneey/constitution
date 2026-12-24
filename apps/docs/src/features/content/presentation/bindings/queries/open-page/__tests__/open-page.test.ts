import { describe, expect, it } from 'bun:test';

import { createContentFake } from '#/__tests__/content.fake';
import { createQueryClientFixture } from '#/presentation/__tests__/docs.fixtures';

import { createOverviewFixture } from '../../../../../__tests__/content.fixtures';
import { openPage } from '../open-page';

describe('openPage', () => {
  it('should open the overview when the router hands no address', async () => {
    // Act
    const page = await openPage({
      ...createContentFake(),
      address: undefined,
      notFound: () => undefined,
      queryClient: createQueryClientFixture(),
    });

    // Assert
    expect(page).toStrictEqual(createOverviewFixture());
  });
});
