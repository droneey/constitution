import type { SiteArchivePort, SiteFile } from '../site-archive.port';

export const SITE_FILE_PATH = 'index.html';

export const createSiteArchiveFake = (): SiteArchivePort => ({
  unpack: async (archive): Promise<readonly SiteFile[]> => [
    {
      content: archive,
      path: SITE_FILE_PATH,
    },
  ],
});
