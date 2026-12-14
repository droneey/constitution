import { z } from 'zod';

// Why: GitHub owns these shapes and adds fields to them, so they are read tolerantly.
const gitHubReleaseDto = z.object({
  assets: z.array(
    z.object({
      name: z.string(),
    }),
  ),
  draft: z.boolean(),
  prerelease: z.boolean(),
  // biome-ignore lint/style/useNamingConvention: GitHub's name for the field
  tag_name: z.string(),
});

const gitHubReleasesDto = z.array(gitHubReleaseDto);

const gitHubLatestReleaseDto = z.object({
  // biome-ignore lint/style/useNamingConvention: GitHub's name for the field
  tag_name: z.string(),
});

export { gitHubLatestReleaseDto, gitHubReleasesDto };
