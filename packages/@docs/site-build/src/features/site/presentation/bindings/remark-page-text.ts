import { replaceSource } from 'fumadocs-core/mdx-plugins/stringifier';
import type { Root } from 'mdast';
import type { VFile } from 'vfile';

// Why: the text for language models is cut from the source file,
// so what the plugins before this one dropped from the page would stay in it.
const remarkPageText =
  () =>
  (tree: Root, file: VFile): void => {
    replaceSource(file, tree, (source) =>
      tree.children.map((node) => source.stringify(node)).join('\n\n'),
    );
  };

export { remarkPageText };
