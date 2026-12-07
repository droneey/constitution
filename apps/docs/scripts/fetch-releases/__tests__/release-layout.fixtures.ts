import fc from 'fast-check';

import type { Release } from '../release-layout.utils';

interface GitHubRelease {
  readonly assets: readonly {
    readonly name: string;
  }[];
  readonly draft: boolean;
  readonly prerelease: boolean;
  // biome-ignore lint/style/useNamingConvention: GitHub's name for the field
  readonly tag_name: string;
}

type GitHubReleaseInput = Partial<Omit<GitHubRelease, 'tag_name'>> & {
  readonly tag?: string;
};

export const createTaggedGitHubRelease = (tag: string): Pick<GitHubRelease, 'tag_name'> => ({
  // biome-ignore lint/style/useNamingConvention: GitHub's name for the field
  tag_name: tag,
});

export const createGitHubRelease = ({
  tag = 'v1.2.3',
  ...overrides
}: GitHubReleaseInput = {}): GitHubRelease => ({
  assets: [
    {
      name: 'constitution-docs.tar.gz',
    },
    {
      name: 'constitution-docs.tar.gz.sha256',
    },
  ],
  draft: false,
  prerelease: false,
  ...overrides,
  ...createTaggedGitHubRelease(tag),
});

export const versions = fc
  .tuple(fc.nat(12), fc.nat(12), fc.nat(12))
  .map((parts) => parts.join('.'));

export const releases: fc.Arbitrary<readonly Release[]> = fc.array(
  fc.record({
    prerelease: fc.boolean(),
    version: versions,
  }),
  {
    maxLength: 8,
  },
);
