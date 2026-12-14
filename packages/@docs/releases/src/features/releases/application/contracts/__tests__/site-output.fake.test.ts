import { createReleaseVersion } from '../../../__tests__/releases.fixtures';
import { createSiteOutputFake } from './site-output.fake';
import { describeSiteOutput } from './site-output.suite';

describeSiteOutput('the site output fake', async () => {
  const current = createReleaseVersion('0.96.0');

  return {
    current,
    existingFolder: '/releases',
    manifestFile: '/book/package.json',
    newFolder: '/new-releases',
    siteOutput: createSiteOutputFake({
      current,
      existingFolders: [
        '/releases',
      ],
    }),
  };
});
