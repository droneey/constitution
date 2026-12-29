import { replaceSource } from 'fumadocs-core/mdx-plugins/stringifier';
import type { Code, InlineCode, Root } from 'mdast';
import { visit } from 'unist-util-visit';
import type { VFile } from 'vfile';

import { VERSION_PLACEHOLDER } from '../constants';

interface ReleaseOptions {
  version: string;
}

const remarkRelease =
  ({ version }: ReleaseOptions): ((tree: Root, file: VFile) => void) =>
  (tree, file): void => {
    const fillVersion = (node: Code | InlineCode): void => {
      node.value = node.value.replaceAll(VERSION_PLACEHOLDER, version);
      replaceSource(file, node, (source) =>
        source.stringify(node).replaceAll(VERSION_PLACEHOLDER, version),
      );
    };

    visit(tree, 'code', fillVersion);
    visit(tree, 'inlineCode', fillVersion);
  };

export { remarkRelease };
