import type { Tone } from '../../theme';
import type { ColumnAlign, StepStatus } from '../constants';

/** A detail, when there is one, follows the label after a dash, in the muted tone. */
interface StepContent {
  readonly detail?: string;
  readonly label: string;
  readonly status: StepStatus;
}

/** The title heads the column in bold; `key` names the cell of each row the column shows. */
interface Column {
  readonly align?: ColumnAlign;
  readonly key: string;
  readonly title: string;
}

/** A row's cells by their column's key; a cell the row leaves out is drawn empty. */
type TableRow = Readonly<Record<string, string>>;

/** Each column is as wide as its widest cell or title, in terminal cells. */
interface TableContent {
  readonly columns: readonly Column[];
  readonly rows: readonly TableRow[];
}

/**
 * The share is `done` of `total`, held between 0 and 100% and rounded down, so it reads 100% only
 * once `done` reaches `total`; a `total` of 0 or less reads 0%.
 */
interface ProgressContent {
  readonly done: number;
  readonly label: string;
  readonly total: number;
}

/** The tone gives the glyph before the bold title; each line follows on a line of its own. */
interface NoteContent {
  readonly lines: readonly string[];
  readonly title: string;
  readonly tone: Tone;
}

/**
 * The title follows the failure glyph in the error tone; each detail stands indented on a line of
 * its own below it, and the hint, when there is one, last, after a hint glyph.
 */
interface FailureContent {
  readonly details: readonly string[];
  readonly hint?: string;
  readonly title: string;
}

/** In a list, every key is padded to the widest key, so the shown texts line up. */
type KeyValue = readonly [
  key: string,
  shown: string,
];

export type {
  Column,
  FailureContent,
  KeyValue,
  NoteContent,
  ProgressContent,
  StepContent,
  TableContent,
  TableRow,
};
