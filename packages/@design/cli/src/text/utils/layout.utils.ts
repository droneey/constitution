import { BAR_CELLS, ColumnAlign, PERCENT } from '../constants';
import type { Column, KeyValue, TableContent } from '../types';

const measureWidth = (text: string): number => Bun.stringWidth(text);

interface PadInput {
  readonly align?: ColumnAlign;
  readonly text: string;
  readonly width: number;
}

const padTo = (input: PadInput): string => {
  const padding = ' '.repeat(Math.max(0, input.width - measureWidth(input.text)));

  return input.align === ColumnAlign.End ? `${padding}${input.text}` : `${input.text}${padding}`;
};

const measureColumnWidths = ({ columns, rows }: TableContent): readonly number[] =>
  columns.map((column: Column) =>
    Math.max(measureWidth(column.title), ...rows.map((row) => measureWidth(row[column.key] ?? ''))),
  );

const measureKeyWidth = (pairs: readonly KeyValue[]): number =>
  Math.max(0, ...pairs.map(([key]) => measureWidth(key)));

interface Share {
  readonly filledCells: number;
  readonly percent: number;
}

interface ShareInput {
  readonly done: number;
  readonly total: number;
}

const computeShare = (input: ShareInput): Share => {
  const ratio = input.total <= 0 ? 0 : Math.min(1, Math.max(0, input.done / input.total));

  return {
    filledCells: Math.round(ratio * BAR_CELLS),
    percent: Math.floor(ratio * PERCENT),
  };
};

export { computeShare, measureColumnWidths, measureKeyWidth, measureWidth, padTo };
