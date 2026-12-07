import { createContentFake } from '#/__tests__/content.fake';
import { createListReleasesFake } from '#/__tests__/list-releases.fake';
import { createSearchPagesFake } from '#/__tests__/search-pages.fake';
import { createReleasesFixture } from '#/features/releases/__tests__/releases.fixtures';
import { createQueryClientFixture } from '#/presentation/__tests__/docs.fixtures';

import type { RouterContext } from '../wiring';

export const createRouterContextFake = (overrides: Partial<RouterContext> = {}): RouterContext => {
  const content = createContentFake();

  return {
    findPage: content.findPage,
    listReleases: createListReleasesFake(createReleasesFixture()).listReleases,
    mdxBodies: content.mdxBodies,
    queryClient: createQueryClientFixture(),
    readNavigation: content.readNavigation,
    searchPages: createSearchPagesFake([]),
    ...overrides,
  };
};
