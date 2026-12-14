/** a page of the book, built in memory from the model */
interface BookPage {
  readonly description: string;
  readonly markdown: string;
  readonly path: string;
  readonly slugs: readonly string[];
  readonly title: string;
}

export type { BookPage };
