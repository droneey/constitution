import type { YamlValue } from '@droneey/constitution-model';

import type { Edit, LeafPath } from '../../shared/value-objects';
import type { Replacement } from './text-lines.value-object';
import { TextLines } from './text-lines.value-object';

enum ParseStatus {
  Parsed = 'parsed',
  Unparsed = 'unparsed',
}

enum RenderStatus {
  Rendered = 'rendered',
  Unrendered = 'unrendered',
}

enum SpliceStatus {
  Refused = 'refused',
  Spliced = 'spliced',
}

type Parsed =
  | {
      readonly status: ParseStatus.Unparsed;
    }
  | {
      readonly status: ParseStatus.Parsed;
      readonly tree: YamlValue;
    };

type Rendered =
  | {
      readonly status: RenderStatus.Unrendered;
    }
  | {
      readonly status: RenderStatus.Rendered;
      readonly text: string;
    };

type Spliced =
  | {
      readonly status: SpliceStatus.Refused;
      readonly leaf: LeafPath;
    }
  | {
      readonly status: SpliceStatus.Spliced;
      readonly text: string;
    };

interface Span {
  readonly end: number;
  readonly start: number;
}

type EditSpliced =
  | {
      readonly status: SpliceStatus.Refused;
    }
  | {
      readonly status: SpliceStatus.Spliced;
      readonly owned: readonly Span[];
      readonly text: string;
    };

interface EditQuestion {
  readonly edit: Edit;
  readonly text: string;
}

interface FormatText {
  readonly parse: (text: string) => Parsed;
  readonly render: (tree: YamlValue) => Rendered;
  readonly spliceEdit: (question: EditQuestion) => EditSpliced;
}

const unparsed = {
  status: ParseStatus.Unparsed,
} satisfies Parsed;

const unrendered = {
  status: RenderStatus.Unrendered,
} satisfies Rendered;

const notSpliced = {
  status: SpliceStatus.Refused,
} satisfies EditSpliced;

const createSpliced = (text: string, owned: readonly Span[]): EditSpliced => ({
  status: SpliceStatus.Spliced,
  owned,
  text,
});

// Why: an edit's replacements come in the text's order,
// so the last is made first and the others keep their spans.
const spliceAll = (text: string, replacements: readonly Replacement[]): EditSpliced =>
  createSpliced(
    replacements.reduceRight(
      (spliced, replacement) => TextLines.replace(spliced, replacement),
      text,
    ),
    replacements,
  );

const FileText = {
  createSpliced,
  notSpliced,
  createParsed: (tree: YamlValue): Parsed => ({
    status: ParseStatus.Parsed,
    tree,
  }),
  createRendered: (text: string): Rendered => ({
    status: RenderStatus.Rendered,
    text,
  }),
  spliceAll,
  spliceOne: (text: string, replacement: Replacement): EditSpliced =>
    spliceAll(text, [
      replacement,
    ]),
  unparsed,
  unrendered,
};

export type { EditQuestion, EditSpliced, FormatText, Parsed, Rendered, Span, Spliced };
export { FileText, ParseStatus, RenderStatus, SpliceStatus };
