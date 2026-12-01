import type { Heading, Root, RootContent } from 'mdast';

import { headingTextOf, isHeading, SECTION_HEADING_DEPTH } from '../markdown';

interface SectionsOptions {
  drop?: readonly string[];
  keep?: string;
}

interface Section {
  body: RootContent[];
  heading: Heading | undefined;
}

interface CutSection {
  readonly body: RootContent[];
  readonly heading: Heading;
}

const sectionsOf = (children: readonly RootContent[]): Section[] => {
  let current: Section = {
    body: [],
    heading: undefined,
  };
  const sections = [
    current,
  ];

  for (const node of children) {
    if (isHeading(node, SECTION_HEADING_DEPTH)) {
      current = {
        body: [],
        heading: node,
      };
      sections.push(current);
    } else {
      current.body.push(node);
    }
  }

  return sections;
};

// Why: a section runs to the next heading of its depth or a shallower one, so its own sub-sections stay in it.
const sectionUnder = (
  children: readonly RootContent[],
  matches: (heading: Heading) => boolean,
): CutSection | undefined => {
  const start = children.findIndex((node) => node.type === 'heading' && matches(node));
  const heading = children[start];

  if (heading?.type !== 'heading') {
    return;
  }

  const end = children.findIndex(
    (node, index) =>
      // Stryker disable next-line ConditionalExpression: only a heading has a depth, so checking its type only narrows it
      index > start && node.type === 'heading' && node.depth <= heading.depth,
  );

  return {
    body: children.slice(start + 1, end === -1 ? undefined : end),
    heading,
  };
};

const remarkSections =
  ({ drop, keep }: SectionsOptions) =>
  (tree: Root): void => {
    tree.children =
      keep === undefined
        ? sectionsOf(tree.children).flatMap(({ heading, body }) =>
            heading !== undefined && drop?.includes(headingTextOf(heading)) === true
              ? []
              : [
                  ...(heading
                    ? [
                        heading,
                      ]
                    : []),
                  ...body,
                ],
          )
        : (sectionUnder(
            tree.children,
            (heading) => heading.depth === SECTION_HEADING_DEPTH && headingTextOf(heading) === keep,
          )?.body ?? []);
  };

export { remarkSections, sectionUnder };
