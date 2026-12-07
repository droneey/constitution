import type { ReactElement } from 'react';

import type { BoxProps } from 'ink';
import { Box, Text } from 'ink';

import type { TableContent } from '../../../text';
import { ColumnAlign, measureColumnWidths } from '../../../text';
import { Space } from '../../../theme';
import { useTheme } from '../../providers';

interface TableProps {
  readonly table: TableContent;
}

const convertAlignToJustify = (align: ColumnAlign | undefined): BoxProps['justifyContent'] =>
  // Stryker disable next-line StringLiteral: a box keeps to its start unless told otherwise
  align === ColumnAlign.End ? 'flex-end' : 'flex-start';

/** Draws the same content as `formatTable`. */
function Table({ table }: TableProps): ReactElement {
  const theme = useTheme();
  const columnWidths = measureColumnWidths(table);

  const renderLine = (
    cellOf: (columnKey: string, title: string) => string,
    lineKey: string,
  ): ReactElement => (
    <Box
      gap={theme.space[Space.GapSm]}
      key={lineKey}
    >
      {table.columns.map((column, index) => (
        <Box
          justifyContent={convertAlignToJustify(column.align)}
          key={column.key}
          width={columnWidths[index]}
        >
          <Text>{cellOf(column.key, column.title)}</Text>
        </Box>
      ))}
    </Box>
  );

  return (
    <Box
      aria-role='table'
      flexDirection='column'
    >
      {
        // Stryker disable next-line StringLiteral: a key only names a line to React, which draws the same with any
        renderLine((_columnKey, title) => theme.strong(title), 'titles')
      }
      {
        // Why: a row has no identity of its own, and a frame never reorders its rows.
        table.rows.map((row, index) =>
          // Stryker disable next-line StringLiteral: a key only names a line to React, which draws the same with any
          renderLine((columnKey) => row[columnKey] ?? '', `row-${index}`),
        )
      }
    </Box>
  );
}

export { Table };
