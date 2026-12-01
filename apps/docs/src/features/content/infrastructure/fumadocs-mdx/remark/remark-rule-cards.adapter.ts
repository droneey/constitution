import { Level } from '@droneey/constitution-model';
import type {
  Code,
  Data,
  Heading,
  InlineCode,
  Paragraph,
  Parent,
  PhrasingContent,
  Root,
  RootContent,
} from 'mdast';
import { toString as mdastTextOf } from 'mdast-util-to-string';

import {
  headingTextOf,
  isHeading,
  PART_HEADING_DEPTH,
  SUBSECTION_HEADING_DEPTH,
  textNode,
} from '../markdown';
import {
  ExampleTone,
  exampleTonesByTitle,
  LEVEL_LETTERS,
  RulePart,
} from './remark-rule-cards.constants';

interface Box extends Parent {
  data: Data;
  type: 'box';
}

interface RuleCard extends Parent {
  data: Data;
  type: 'ruleCard';
}

declare module 'mdast' {
  interface RootContentMap {
    box: Box;
    ruleCard: RuleCard;
  }
}

interface RuleSection {
  readonly facts: Paragraph;
  readonly heading: Heading;
  readonly level: Level;
}

type Properties = Readonly<Record<string, string | string[]>>;

const levelsByWord: ReadonlyMap<string, Level> = new Map(
  Object.values(Level).map((level) => [
    level.toUpperCase(),
    level,
  ]),
);

const part = (partName: string, partValue = ''): Properties => ({
  [`data-${partName}`]: partValue,
});

const span = (properties: Properties, children: PhrasingContent[]): PhrasingContent => ({
  children,
  data: {
    hName: 'span',
    hProperties: {
      ...properties,
    },
  },
  // Stryker disable next-line StringLiteral: mdast-util-to-hast renders a node by its data and children whatever its type, so the page is the same
  type: 'emphasis',
});

const paragraph = (properties: Properties, children: PhrasingContent[]): Paragraph => ({
  children,
  data: {
    hProperties: {
      ...properties,
    },
  },
  type: 'paragraph',
});

const code = (text: string): InlineCode => ({
  type: 'inlineCode',
  value: text,
});

const box = (properties: Properties, children: RootContent[]): Box => ({
  children,
  data: {
    hName: 'div',
    hProperties: {
      ...properties,
    },
  },
  // Stryker disable next-line StringLiteral: mdast-util-to-hast renders a node by its data and children whatever its type, so the page is the same
  type: 'box',
});

// Why: the generate step writes a rule as a heading of its id, then a line of its facts that opens with its level in bold.
const ruleSectionOf = (
  node: RootContent,
  next: RootContent | undefined,
): RuleSection | undefined => {
  if (!isHeading(node, SUBSECTION_HEADING_DEPTH) || next?.type !== 'paragraph') {
    return;
  }

  const [first] = next.children;
  const level = first?.type === 'strong' ? levelsByWord.get(mdastTextOf(first)) : undefined;

  return level === undefined
    ? undefined
    : {
        facts: next,
        heading: node,
        level,
      };
};

const sectionEndOf = (children: readonly RootContent[], headingIndex: number): number => {
  const nextIndex = children.findIndex(
    (child, index) =>
      index > headingIndex &&
      // Stryker disable next-line ConditionalExpression: only a heading has a depth, so checking its type only narrows it
      ((child.type === 'heading' && child.depth <= SUBSECTION_HEADING_DEPTH) ||
        child.type === 'ruleCard'),
  );

  return nextIndex === -1 ? children.length : nextIndex;
};

const whyParagraphOf = (children: PhrasingContent[], isLabelled: boolean): Paragraph =>
  paragraph(part('rule-why'), [
    ...(isLabelled
      ? [
          span(part('rule-why-label'), [
            textNode(RulePart.Why),
          ]),
        ]
      : []),
    ...children,
  ]);

interface Column {
  node: RootContent;
  tone: ExampleTone | undefined;
}

const columnOf = (node: Code): Column => {
  // Stryker disable next-line StringLiteral: a code block without a meta has no title either way
  const meta = node.meta ?? '';
  // Stryker disable next-line StringLiteral: a code block without a title matches no tone either way
  const title = /title="([^"]+)"/.exec(meta)?.[1] ?? '';
  const tone = exampleTonesByTitle.get(title);

  return {
    node:
      tone === undefined
        ? node
        : box(part('rule-example-column', tone), [
            {
              children: [
                span(part('rule-example-label'), [
                  textNode(title),
                ]),
              ],
              type: 'paragraph',
            },
            {
              ...node,
              meta: meta.replace(/title="[^"]*"/, '').trim() || undefined,
            },
          ]),
    tone,
  };
};

const exampleOf = (nodes: readonly RootContent[]): Box => {
  const columns = nodes.map(
    (node): Column =>
      // Stryker disable next-line ConditionalExpression: only code has a meta to title it, so the type check only narrows the type
      node.type === 'code'
        ? columnOf(node)
        : {
            node,
            tone: undefined,
          },
  );
  const tones = new Set(columns.map(({ tone }) => tone));

  return box(
    part(
      'rule-example',
      tones.has(ExampleTone.Avoid) && tones.has(ExampleTone.Prefer) ? 'pair' : '',
    ),
    columns.map(({ node }) => node),
  );
};

// Why: the id is written as its own anchor, so the mark the heading opens with stays out of it.
const ruleHeadingOf = (heading: Heading, level: Level): Heading => {
  const id = headingTextOf(heading);

  return {
    ...heading,
    children: [
      span(part('rule-mark', level), [
        span(part('rule-mark-letter'), [
          textNode(LEVEL_LETTERS[level]),
        ]),
        span(
          {
            className: [
              'sr-only',
            ],
          },
          [
            textNode(level.toUpperCase()),
          ],
        ),
      ]),
      code(id),
      textNode(` [#${id}]`),
    ],
    data: {
      ...heading.data,
      hProperties: {
        ...heading.data?.hProperties,
        ...part('rule'),
      },
    },
  };
};

interface BodyPart {
  readonly heading: Heading;
  readonly nodes: RootContent[];
}

interface Body {
  readonly lead: RootContent[];
  readonly parts: readonly BodyPart[];
}

const bodyOf = (nodes: readonly RootContent[]): Body => {
  const lead: RootContent[] = [];
  const parts: BodyPart[] = [];
  let open = lead;

  for (const node of nodes) {
    if (isHeading(node, PART_HEADING_DEPTH)) {
      open = [];
      parts.push({
        heading: node,
        nodes: open,
      });
    } else {
      open.push(node);
    }
  }

  return {
    lead,
    parts,
  };
};

const renderedPartOf = ({ heading, nodes }: BodyPart): RootContent[] => {
  const name = headingTextOf(heading);

  if (name === RulePart.Why) {
    return nodes.map((node, index) =>
      node.type === 'paragraph' ? whyParagraphOf(node.children, index === 0) : node,
    );
  }

  if (name === RulePart.Examples) {
    return [
      exampleOf(nodes),
    ];
  }

  return [
    heading,
    ...nodes,
  ];
};

const cardOf = ({ facts, heading, level }: RuleSection, body: RootContent[]): RuleCard => {
  const { lead, parts } = bodyOf(body);

  return {
    children: [
      paragraph(part('rule-meta'), [
        span(part('rule-level', level), [
          textNode(level.toUpperCase()),
        ]),
        ...facts.children.slice(1),
      ]),
      ruleHeadingOf(heading, level),
      ...lead,
      ...parts.flatMap(renderedPartOf),
    ],
    data: {
      hName: 'section',
      hProperties: {
        ...part('rule-card'),
      },
    },
    type: 'ruleCard',
  };
};

const remarkRuleCards =
  () =>
  (tree: Root): void => {
    // Why: from the last rule up, so a rule ends at the card that follows it.
    for (const [index, node] of [
      ...tree.children.entries(),
    ].reverse()) {
      const ruleSection = ruleSectionOf(node, tree.children[index + 1]);

      if (ruleSection !== undefined) {
        const endIndex = sectionEndOf(tree.children, index);

        tree.children.splice(
          index,
          endIndex - index,
          cardOf(ruleSection, tree.children.slice(index + 2, endIndex)),
        );
      }
    }
  };

export { remarkRuleCards };
