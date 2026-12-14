import { describe, expect, it } from 'bun:test';

import { createContentFake } from '#/__tests__/content.fake';
import { createQueryClientFixture } from '#/presentation/__tests__/docs.fixtures';

import { createOverviewFixture } from '../../../../../__tests__/content.fixtures';
import { openPage } from '../open-page';

describe('openPage', () => {
  it('should open the overview when the router hands no address', async () => {
    // Arrange
    const content = createContentFake();
    // Act
    const page = await openPage({
      address: undefined,
      findPage: content.findPage,
      mdxBodies: content.mdxBodies,
      notFound: () => undefined,
      queryClient: createQueryClientFixture(),
      readNavigation: content.readNavigation,
    });

    // Assert
    expect(page).toStrictEqual(createOverviewFixture());
  });
});
