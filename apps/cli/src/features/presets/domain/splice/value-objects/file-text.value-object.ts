import type { YamlValue } from '@droneey/constitution-model';

import type { Edit, LeafPath } from '../../shared/value-objects';

/** A text read into its tree, or a text its format cannot read. */
type Parsed =
  | {
      readonly isParsed: false;
    }
  | {
      readonly isParsed: true;
      readonly tree: YamlValue;
    };

/** A tree written in a format, or a tree the format cannot hold. */
type Rendered =
  | {
      readonly isRendered: false;
    }
  | {
      readonly isRendered: true;
      readonly text: string;
    };

/** A text an edit list was spliced into, or the leaf of the first edit no splice can make. */
type Spliced =
  | {
      readonly isSpliced: false;
      readonly leaf: LeafPath;
    }
  | {
      readonly isSpliced: true;
      readonly text: string;
    };

/** A span of a text, from its start to its end. */
interface Span {
  readonly end: number;
  readonly start: number;
}

/**
 * One edit spliced into a text: the new text and the spans of the old text the edit owns, which alone may change;
 * an insertion owns the empty span where it goes. Or no splice: the edit cannot be made without writing more.
 */
type EditSpliced =
  | {
      readonly isSpliced: false;
    }
  | {
      readonly isSpliced: true;
      readonly owned: readonly Span[];
      readonly text: string;
    };

/** A text and the one edit to splice into it. */
interface EditQuestion {
  readonly edit: Edit;
  readonly text: string;
}

/** How a format reads a text, writes a tree whole, and splices one edit into a text it never writes again. */
interface FormatText {
  readonly parse: (text: string) => Parsed;
  readonly render: (tree: YamlValue) => Rendered;
  readonly spliceEdit: (question: EditQuestion) => EditSpliced;
}

const unparsed: Parsed = {
  isParsed: false,
};

const unrendered: Rendered = {
  isRendered: false,
};

const notSpliced: EditSpliced = {
  isSpliced: false,
};

const FileText = {
  editSpliced: (text: string, owned: readonly Span[]): EditSpliced => ({
    isSpliced: true,
    owned,
    text,
  }),
  notSpliced,
  parsed: (tree: YamlValue): Parsed => ({
    isParsed: true,
    tree,
  }),
  rendered: (text: string): Rendered => ({
    isRendered: true,
    text,
  }),
  unparsed,
  unrendered,
};

export type { EditQuestion, EditSpliced, FormatText, Parsed, Rendered, Span, Spliced };
export { FileText };
