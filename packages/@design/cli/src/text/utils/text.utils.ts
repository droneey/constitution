import type { Theme } from '../../theme';
import { Glyph, Space, Tone } from '../../theme';
import { ColumnAlign, DETAIL_SEPARATOR, ELLIPSIS, STEP_LOOKS, TONE_GLYPHS } from '../constants';
import type {
  Column,
  FailureContent,
  KeyValue,
  NoteContent,
  ProgressContent,
  StepContent,
  TableContent,
} from '../types';
import { computeShare, measureColumnWidths, measureKeyWidth, padTo } from './layout.utils';

const createIndent = (theme: Theme): string => ' '.repeat(theme.space[Space.InsetSm]);

const createColumnGap = (theme: Theme): string => ' '.repeat(theme.space[Space.GapSm]);

const createGap = (theme: Theme): string => ' '.repeat(theme.space[Space.GapXs]);

/** Draws the title bold in the accent tone. */
const formatHeading = (theme: Theme, title: string): string =>
  theme.strong(theme.paint(Tone.Accent, title));

/** Draws the step on one line: its status glyph in the status's tone, its label and its detail. */
const formatStep = (theme: Theme, step: StepContent): string => {
  const { glyph, tone } = STEP_LOOKS[step.status];
  const detailText =
    step.detail === undefined ? '' : theme.paint(Tone.Muted, `${DETAIL_SEPARATOR}${step.detail}`);

  return `${theme.paint(tone, theme.glyphs[glyph])}${createGap(theme)}${step.label}${detailText}`;
};

/** Draws each step as `formatStep` does, one a line, joined by `\n`. */
const formatTaskList = (theme: Theme, steps: readonly StepContent[]): string =>
  steps.map((step) => formatStep(theme, step)).join('\n');

/** Stands in for a spinner where nothing may move: a still glyph, the label and an ellipsis. */
const formatWaiting = (theme: Theme, label: string): string =>
  `${theme.paint(Tone.Accent, theme.glyphs[Glyph.Step])}${createGap(theme)}${label}${ELLIPSIS}`;

/** Draws the label, `done/total` and the share in percent on one line, with no bar. */
const formatProgress = (theme: Theme, progress: ProgressContent): string =>
  `${progress.label}${createGap(theme)}${progress.done}/${progress.total}${createGap(theme)}${theme.paint(
    Tone.Muted,
    `(${computeShare(progress).percent}%)`,
  )}`;

/** Draws the note's glyph and title on its first line and each of its lines indented below. */
const formatNote = (theme: Theme, note: NoteContent): string =>
  [
    `${theme.paint(note.tone, theme.glyphs[TONE_GLYPHS[note.tone]])}${createGap(theme)}${theme.strong(note.title)}`,
    ...note.lines.map((line) => `${createIndent(theme)}${line}`),
  ].join('\n');

/** Draws the failure as `FailureContent` lays it out, its lines joined by `\n`. */
const formatFailure = (theme: Theme, failure: FailureContent): string =>
  [
    `${theme.paint(Tone.Error, theme.glyphs[Glyph.Failure])}${createGap(theme)}${theme.strong(failure.title)}`,
    ...failure.details.map((detail) => `${createIndent(theme)}${detail}`),
    ...(failure.hint === undefined
      ? []
      : [
          `${createIndent(theme)}${theme.paint(Tone.Muted, `${theme.glyphs[Glyph.Hint]}${createGap(theme)}${failure.hint}`)}`,
        ]),
  ].join('\n');

/**
 * Draws a bold line of titles and then one line per row, each cell padded to its column's width.
 * Trailing spaces are cut from each line.
 */
const formatTable = (theme: Theme, table: TableContent): string => {
  const columnWidths = measureColumnWidths(table);

  const formatLine = (cellOf: (column: Column) => string): string =>
    table.columns
      .map((column, index) =>
        padTo({
          align: column.align ?? ColumnAlign.Start,
          text: cellOf(column),
          width: columnWidths[index] ?? 0,
        }),
      )
      .join(createColumnGap(theme))
      .trimEnd();

  return [
    theme.strong(formatLine((column) => column.title)),
    ...table.rows.map((row) => formatLine((column) => row[column.key] ?? '')),
  ].join('\n');
};

/** Draws one pair a line, the key muted; an empty list draws an empty string. */
const formatKeyValues = (theme: Theme, pairs: readonly KeyValue[]): string => {
  const keyWidth = measureKeyWidth(pairs);

  return pairs
    .map(
      ([key, shown]) =>
        `${theme.paint(
          Tone.Muted,
          padTo({
            text: key,
            width: keyWidth,
          }),
        )}${createColumnGap(theme)}${shown}`,
    )
    .join('\n');
};

export {
  formatFailure,
  formatHeading,
  formatKeyValues,
  formatNote,
  formatProgress,
  formatStep,
  formatTable,
  formatTaskList,
  formatWaiting,
};
