import { createPagesFixture } from '../../../__tests__/content.fixtures';
import { createSiteExportFake } from './site-export.fake';
import { describeSiteExport } from './site-export.suite';

describeSiteExport('the fake', () =>
  Promise.resolve({
    pages: createPagesFixture(),
    site: createSiteExportFake(createPagesFixture()),
  }),
);
