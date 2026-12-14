import type { AbsolutePath } from '../../../domain/source/value-objects';
import type { RepositoryReaderPort } from '../../contracts';

interface ReadPageMarkdownPorts {
  readonly repositoryReader: RepositoryReaderPort;
}

type ReadPageMarkdownUseCase = (file: AbsolutePath) => string | undefined;

const createReadPageMarkdown =
  ({ repositoryReader }: ReadPageMarkdownPorts): ReadPageMarkdownUseCase =>
  (file: AbsolutePath) =>
    repositoryReader.readMarkdown(file);

export type { ReadPageMarkdownUseCase };
export { createReadPageMarkdown };
