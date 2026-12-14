import type { Root } from 'mdast';
import { visit } from 'unist-util-visit';
import type { VFile } from 'vfile';

import type { ResolveRepositoryLinkUseCase } from '../../application/use-cases/queries';
import { AbsolutePath } from '../../domain/source/value-objects';

interface RepoLinksOptions {
  readonly resolveRepositoryLink: ResolveRepositoryLinkUseCase;
}

/** @throws {InvalidValueError} when the file's path is relative */
const remarkRepoLinks =
  ({ resolveRepositoryLink }: RepoLinksOptions) =>
  (tree: Root, file: VFile): void => {
    if (file.path === undefined) {
      return;
    }

    const filePath = AbsolutePath.create(file.path);

    visit(tree, 'link', (link) => {
      link.url = resolveRepositoryLink(filePath, link.url) ?? link.url;
    });
  };

export { remarkRepoLinks };
