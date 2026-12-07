import { describe, expect, it } from 'bun:test';

import { formatGolden, readGoldenFileText } from '#/__tests__/golden.fixtures';
import { renderFrame } from '#/ink/__tests__/ink.fixtures';
import { ColumnAlign } from '#/text';

import { Table } from '../table';

describe('Table', () => {
  it('should line up each column, a column of numbers to the end, as the golden file shows it', async () => {
    // Act
    const golden = formatGolden({
      'a column of text and a column of numbers': renderFrame(
        <Table
          table={{
            columns: [
              {
                key: 'block',
                title: 'Block',
              },
              {
                align: ColumnAlign.End,
                key: 'rules',
                title: 'Rules',
              },
            ],
            rows: [
              {
                block: 'typescript',
                rules: '42',
              },
              {
                block: 'ink',
              },
            ],
          }}
        />,
      ),
    });

    // Assert
    expect(golden).toBe(await readGoldenFileText(new URL('table.golden.txt', import.meta.url)));
  });
});
