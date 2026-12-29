import type { Stringifier } from 'fumadocs-core/mdx-plugins/stringifier';
import { replaceSource } from 'fumadocs-core/mdx-plugins/stringifier';
import type { Definition, Link, Root } from 'mdast';
import { visit } from 'unist-util-visit';
import type { VFile } from 'vfile';

import type { ResolveRepositoryLinkUseCase } from '../../application/use-cases/queries';
import { AbsolutePath } from '../../domain/source/value-objects';
import type { FindLinkedTerm } from './find-linked-term';

const DEFINITION_TARGET = /(?<=\[(?:\\.|[^\\\]])*\]:).*/s;

// Why: a link is written again from its parts, since its source holds the address in many forms,
// and its label from the source, where its brackets are escaped.
const formatLink = (node: Definition | Link, source: Stringifier): string => {
  const target = node.title
    ? `${node.url} "${node.title.replaceAll(/["\\]/g, String.raw`\$&`)}"`
    : node.url;

  return node.type === 'link'
    ? `[${source.inner(node)}](${target})`
    : source.stringify(node).replace(DEFINITION_TARGET, () => ` ${target}`);
};

interface RepoLinksOptions {
  readonly findLinkedTerm: FindLinkedTerm;
  readonly resolveRepositoryLink: ResolveRepositoryLinkUseCase;
}

/**
 * @throws {InvalidValueError} when the file's path is relative
 * @throws {SourceError} when a link names a term the standard book does not define
 */
const remarkRepoLinks =
  ({ findLinkedTerm, resolveRepositoryLink }: RepoLinksOptions) =>
  (tree: Root, file: VFile): void => {
    if (file.path === undefined) {
      return;
    }

    const filePath = AbsolutePath.create(file.path);

    visit(tree, (node) => {
      if (node.type === 'link' || node.type === 'definition') {
        const url =
          findLinkedTerm(filePath, node.url)?.address ??
          resolveRepositoryLink(filePath, node.url) ??
          node.url;

        if (url !== node.url) {
          node.url = url;
          replaceSource(file, node, (source) => formatLink(node, source));
        }
      }
    });
  };

export { remarkRepoLinks };
