const FILE_START_PREFIX = 'diff --git ';

const NEW_FILE_PREFIX = '+++ ';

const NEW_FILE_PATH_PREFIX = '+++ b/';

const HUNK_PATTERN = /^@@ -\d+(?:,\d+)? \+(?<start>\d+)(?:,(?<count>\d+))? @@/u;

// Why: a hunk that only removes lines stands after its start line, so the two lines around the gap
// are the ones it touched.
const listHunkLines = (start: number, count: number): readonly number[] =>
  count === 0
    ? [
        start,
        start + 1,
      ]
    : Array.from(
        {
          length: count,
        },
        (_, offset) => start + offset,
      );

// Why: reads the patch of `git diff --unified=0` with the prefixes `a/` and `b/`:
// each file as it is now, with the lines of it that the change wrote
// or that stand next to lines it removed; a file the change removed is left out.
// shortcut: a path git quotes, one holding a quote, a backslash or a control character,
// keeps its quotes and so matches no file; unquote it if such a file appears.
const readTouchedLines = (patchText: string): ReadonlyMap<string, readonly number[]> => {
  const linesByPath = new Map<string, number[]>();
  // Stryker disable next-line BooleanLiteral: git's patch opens with a file's header, which sets it
  let isInHeader = false;
  let fileLines: number[] | undefined;

  for (const line of patchText.split('\n')) {
    const hunk = HUNK_PATTERN.exec(line)?.groups;

    if (line.startsWith(FILE_START_PREFIX)) {
      isInHeader = true;
      fileLines = undefined;
    } else if (isInHeader && line.startsWith(NEW_FILE_PREFIX)) {
      isInHeader = false;

      if (line.startsWith(NEW_FILE_PATH_PREFIX)) {
        fileLines = [];
        linesByPath.set(line.slice(NEW_FILE_PATH_PREFIX.length), fileLines);
      }
    } else if (hunk !== undefined && fileLines !== undefined) {
      fileLines.push(
        ...listHunkLines(Number(hunk.start), hunk.count === undefined ? 1 : Number(hunk.count)),
      );
    }
  }

  return linesByPath;
};

export { readTouchedLines };
