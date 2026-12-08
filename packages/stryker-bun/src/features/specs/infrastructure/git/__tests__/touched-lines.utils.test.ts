import { describe, expect, it } from 'bun:test';

import { readTouchedLines } from '../touched-lines.utils.ts';

const modifiedFilePatch = [
  'diff --git a/src/order.ts b/src/order.ts',
  'index 1111111..2222222 100644',
  '--- a/src/order.ts',
  '+++ b/src/order.ts',
  '@@ -2 +2 @@',
  '-b',
  '+B',
  '@@ -15,0 +16,12 @@',
  '+++ b/src/header-like.ts',
  '+const hunk = "@@ -1 +2 @@";',
  '@@ -40,12 +29,0 @@',
  '-i',
  '-j',
].join('\n');

const removedFilePatch = [
  'diff --git a/src/gone.ts b/src/gone.ts',
  'deleted file mode 100644',
  'index 3333333..0000000',
  '--- a/src/gone.ts',
  '+++ /dev/null',
  '@@ -1 +0,0 @@',
  '-gone',
].join('\n');

const binaryFilePatch = [
  'diff --git a/logo.png b/logo.png',
  'index 4444444..5555555 100644',
  'Binary files a/logo.png and b/logo.png differ',
].join('\n');

const addedFilePatch = [
  'diff --git a/src/added.ts b/src/added.ts',
  'new file mode 100644',
  'index 0000000..6666666',
  '--- /dev/null',
  '+++ b/src/added.ts',
  '@@ -0,0 +1,2 @@',
  '+a',
  '+b',
].join('\n');

describe('readTouchedLines', () => {
  it.each([
    {
      condition: 'a hunk replaces a line, one adds lines and one only removes lines',
      patchText: modifiedFilePatch,
      touchedLines: new Map([
        [
          'src/order.ts',
          [
            2,
            16,
            17,
            18,
            19,
            20,
            21,
            22,
            23,
            24,
            25,
            26,
            27,
            29,
            30,
          ],
        ],
      ]),
    },
    {
      condition: 'the change adds a file, then removes one and edits a binary one',
      patchText: [
        addedFilePatch,
        removedFilePatch,
        binaryFilePatch,
      ].join('\n'),
      touchedLines: new Map([
        [
          'src/added.ts',
          [
            1,
            2,
          ],
        ],
      ]),
    },
    {
      condition: 'the change touches nothing',
      patchText: '',
      touchedLines: new Map(),
    },
  ])(
    'should map each file as it is now to the lines the change touched when $condition',
    ({ patchText, touchedLines }) => {
      // Act
      const found = readTouchedLines(patchText);

      // Assert
      expect(found).toStrictEqual(touchedLines);
    },
  );
});
