import type { Page } from '#/features/content';
import { APP_NAME } from '#/shared/constants';

const formatDocsPageTitle = (page: Page | undefined): string =>
  page === undefined ? APP_NAME : `${page.title} · ${APP_NAME}`;

export { formatDocsPageTitle };
