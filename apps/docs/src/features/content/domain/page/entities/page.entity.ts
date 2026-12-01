import { PATH_SEPARATOR } from '../../shared/constants';

interface PageLocation {
  readonly collection: string;
  readonly path: string;
}

interface Page extends PageLocation {
  readonly description: string;
  readonly title: string;
}

type PageCatalog = Readonly<Record<string, Page>>;

const catalogKeyOf = (slugs: readonly string[]): string => slugs.join(PATH_SEPARATOR);

// Why: two collections hold the README under one path.
const keyOf = ({ collection, path }: PageLocation): string => `${collection}:${path}`;

const Page = {
  catalogKeyOf,
  keyOf,
} as const;

export type { PageCatalog, PageLocation };
export { Page };
