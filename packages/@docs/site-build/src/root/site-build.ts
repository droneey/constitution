import type { SiteModules, SiteSource } from '#/features/site';
import {
  createFindDocumentIcon,
  createFindGuideIcon,
  createListBookPages,
  createListBookTerms,
  createReadEntryDescription,
  createReadPageMarkdown,
  createReadRelease,
  createReadSectionSummary,
  createReadSiteLayout,
  createReadTagline,
  createResolveRepositoryLink,
  createSiteModules,
  createSiteSource,
} from '#/features/site';
import { createFileSystemRepositoryReader } from '#/features/site/infrastructure/file-system';
import { createModelBookReader } from '#/features/site/infrastructure/model';

interface SiteBuildSettings {
  readonly docsRoute: string;
  readonly repositoryRoot: string;
  readonly repositoryUrl: string;
}

const wireSite = ({ docsRoute, repositoryRoot, repositoryUrl }: SiteBuildSettings) => {
  const repositoryReader = createFileSystemRepositoryReader({
    docsRoute,
    root: repositoryRoot,
    url: repositoryUrl,
  });
  const bookReader = createModelBookReader({
    docsRoute,
    root: repositoryRoot,
  });

  return {
    findDocumentIcon: createFindDocumentIcon({
      repositoryReader,
    }),
    findGuideIcon: createFindGuideIcon({
      repositoryReader,
    }),
    listBookPages: createListBookPages({
      bookReader,
    }),
    listBookTerms: createListBookTerms({
      bookReader,
    }),
    readEntryDescription: createReadEntryDescription({
      repositoryReader,
    }),
    readPageMarkdown: createReadPageMarkdown({
      repositoryReader,
    }),
    readRelease: createReadRelease({
      repositoryReader,
    }),
    readSectionSummary: createReadSectionSummary({
      repositoryReader,
    }),
    readSiteLayout: createReadSiteLayout({
      repositoryReader,
    }),
    readTagline: createReadTagline({
      repositoryReader,
    }),
    resolveRepositoryLink: createResolveRepositoryLink({
      repositoryReader,
    }),
  };
};

const createSiteModulesPlugin = (settings: SiteBuildSettings): SiteModules =>
  createSiteModules(wireSite(settings));

const createSiteSourceConfig = (settings: SiteBuildSettings): SiteSource =>
  createSiteSource({
    ...wireSite(settings),
    repositoryRoot: settings.repositoryRoot,
  });

export type { SiteBuildSettings, SiteSource };
export { createSiteModulesPlugin, createSiteSourceConfig };
