import { createSiteArchiveFake, SITE_FILE_PATH } from './site-archive.fake';
import { describeSiteArchive } from './site-archive.suite';

describeSiteArchive('the site archive fake', async () => {
  const archive = new TextEncoder().encode('<html></html>');

  return {
    archive,
    files: [
      {
        content: archive,
        path: SITE_FILE_PATH,
      },
    ],
    siteArchive: createSiteArchiveFake(),
  };
});
