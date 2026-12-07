import { describe, expect, it } from 'bun:test';

import { formatGolden, readGoldenFileText } from '#/__tests__/golden.fixtures';
import { collectMarkedSpans, createMarkingTheme } from '#/__tests__/theme.fixtures';
import { renderFrame } from '#/ink/__tests__/ink.fixtures';

import { KeyValueList } from '../key-value-list';

describe('KeyValueList', () => {
  it('should line up the values after the widest key, as the golden file shows them', async () => {
    // Act
    const golden = formatGolden({
      'keys of two widths': renderFrame(
        <KeyValueList
          pairs={[
            [
              'version',
              '0.80.0',
            ],
            [
              'blocks',
              '18',
            ],
          ]}
        />,
      ),
    });

    // Assert
    expect(golden).toBe(
      await readGoldenFileText(new URL('key-value-list.golden.txt', import.meta.url)),
    );
  });

  it('should draw the keys in the muted tone', () => {
    // Arrange
    const theme = createMarkingTheme();

    // Act
    const frame = renderFrame(
      <KeyValueList
        pairs={[
          [
            'version',
            '1',
          ],
        ]}
      />,
      theme,
    );

    // Assert
    expect(collectMarkedSpans(frame)).toStrictEqual([
      [
        'muted',
        'version',
      ],
    ]);
  });
});
