import type { YamlValue } from '@droneey/constitution-model';
import type { Theme } from '@droneey/design-cli';
import { Tone } from '@droneey/design-cli';

import type {
  HeldChange,
  OverwrittenLeaf,
  ReportedLeaf,
} from '../../domain/root-files/value-objects';
import { HeldKind } from '../../domain/root-files/value-objects';
import type { Segment } from '../../domain/shared/value-objects';
import { LeafPath, Tree } from '../../domain/shared/value-objects';
import { ABSENT, FROM, TO } from './presets-report.messages';

const PLAIN_WORD = /^[A-Za-z_$-][\w$-]*$/;

const quoteWord = (word: string): string => (PLAIN_WORD.test(word) ? word : JSON.stringify(word));

const writeSegment = (segment: Segment, index: number): string => {
  if ('key' in segment) {
    if (!PLAIN_WORD.test(segment.key)) {
      return `[${JSON.stringify(segment.key)}]`;
    }

    return index === 0 ? segment.key : `.${segment.key}`;
  }

  return 'field' in segment
    ? `[${segment.field}=${quoteWord(segment.equals)}]`
    : `[=${JSON.stringify(Tree.convertToPlain(segment.item))}]`;
};

const writeLeaf = (leaf: LeafPath): string => leaf.map(writeSegment).join('');

const writeNode = (node: YamlValue): string => {
  const plain = Tree.convertToPlain(node);

  return plain === undefined ? ABSENT : JSON.stringify(plain);
};

const paintPath = (theme: Theme, path: string): string => theme.paint(Tone.Accent, path);

const writeReported = (theme: Theme, label: string, { leaf, path }: ReportedLeaf): string =>
  `${label} ${paintPath(theme, path)} ${writeLeaf(leaf)}`;

const writeChange = ({ after, before }: OverwrittenLeaf): string =>
  `${FROM} ${writeNode(before)} ${TO} ${writeNode(after)}`;

const shapeReported = ({ leaf, path }: ReportedLeaf): unknown => ({
  leaf: LeafPath.write(leaf),
  path,
});

const shapeOverwritten = ({ after, before, leaf, path }: OverwrittenLeaf): unknown => ({
  after: Tree.convertToPlain(after),
  before: Tree.convertToPlain(before),
  leaf: LeafPath.write(leaf),
  path,
});

const shapeHeld = (change: HeldChange): unknown =>
  change.kind === HeldKind.Remove
    ? {
        kind: change.kind,
        path: change.path,
        text: change.now,
      }
    : {
        kind: change.kind,
        leaves: change.leaves.map(shapeOverwritten),
        path: change.path,
      };

export {
  paintPath,
  shapeHeld,
  shapeOverwritten,
  shapeReported,
  writeChange,
  writeLeaf,
  writeReported,
};
