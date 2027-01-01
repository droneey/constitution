import type { Root } from 'mdast';

import { findLead } from '#/libs/mdast';

const dropTitle = (tree: Root): void => {
  const lead = findLead(tree.children);

  if (lead === undefined) {
    return;
  }

  tree.children.shift();
  lead.summary?.children.shift();

  if (lead.summary?.children.length === 0) {
    tree.children.shift();
  }
};

const remarkDropTitle = (): ((tree: Root) => void) => dropTitle;

export { dropTitle, remarkDropTitle };
