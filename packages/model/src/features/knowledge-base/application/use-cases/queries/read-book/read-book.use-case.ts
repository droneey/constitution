import { draftBook, readDraftedBook } from '../../../../domain/book/services';
import type { BookFiles, ReadBook } from '../../../../domain/book/value-objects';
import type { YamlReader } from '../../../contracts';

/** What an operation that reads books is handed: the YAML reader. */
interface ReadingDependencies {
  readonly yamlReader: YamlReader;
}

/**
 * Reads a book into its records, with every finding of the reading itself: the folders give the tree, each YAML file
 * its records, each rule file its front matter and text.
 */
const createReadBook =
  (ports: ReadingDependencies) =>
  (input: BookFiles): ReadBook => {
    const draft = draftBook(input);
    const decoded = new Map(
      draft.decoding.map((file) => [
        file.path,
        ports.yamlReader.read(file.text),
      ]),
    );

    return readDraftedBook(draft, decoded);
  };

export type { ReadingDependencies };
export { createReadBook };
