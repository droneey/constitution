import { spaceGapLg, spaceInsetLg } from '@droneey/design-browser';
import { renderMermaidSVG } from 'beautiful-mermaid';
import { fromHtml } from 'hast-util-from-html';
import type { Data, Node, Root } from 'mdast';

import { replaceFencedBlocks } from '../markdown';
import { DIAGRAM_COLOURS, DIAGRAM_LANGUAGE } from './remark-diagrams.constants';

interface Diagram extends Node {
  data: Data;
  type: 'diagram';
}

declare module 'mdast' {
  interface BlockContentMap {
    diagram: Diagram;
  }
  interface RootContentMap {
    diagram: Diagram;
  }
}

type FigureContent = NonNullable<Data['hChildren']>[number];

type ParsedContent = ReturnType<typeof fromHtml>['children'][number];

const formatLabel = (chart: string): string =>
  `Diagram: ${[
    ...chart.matchAll(/\[([^\]]+)\]/g),
  ]
    .map((match) => match[1])
    .join(', ')}`;

const checkIsFigureContent = (child: ParsedContent): child is FigureContent =>
  // Stryker disable next-line ConditionalExpression,LogicalOperator,StringLiteral: a fragment of SVG holds no doctype and no ESM, so the check only narrows the type
  child.type !== 'doctype' && child.type !== 'mdxjsEsm';

const renderDiagram = (chart: string): Diagram => {
  const svg = renderMermaidSVG(chart, {
    ...DIAGRAM_COLOURS,
    layerSpacing: spaceGapLg,
    nodeSpacing: spaceGapLg,
    padding: spaceInsetLg,
    transparent: true,
  });
  const parsed = fromHtml(svg, {
    fragment: true,
    // Stryker disable next-line StringLiteral: the fragment opens with its svg element, which puts the parser in SVG's space either way
    space: 'svg',
  });
  // Stryker disable next-line MethodExpression: a fragment of SVG holds no doctype and no ESM, so the filter only narrows the type
  const elements = parsed.children.filter(checkIsFigureContent);

  return {
    data: {
      hChildren: elements,
      hName: 'figure',
      hProperties: {
        'aria-label': formatLabel(chart),
        'data-diagram': '',
        role: 'img',
      },
    },
    // Stryker disable next-line StringLiteral: mdast-util-to-hast renders a node by its data whatever its type, so the page is the same
    type: 'diagram',
  };
};

const remarkDiagrams =
  () =>
  (tree: Root): void => {
    replaceFencedBlocks(tree, DIAGRAM_LANGUAGE, (code) => renderDiagram(code.value));
  };

export { remarkDiagrams };
