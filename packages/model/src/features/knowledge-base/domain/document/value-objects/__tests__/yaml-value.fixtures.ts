import type { Draw } from '../../../shared/utils/__tests__/draws.fixtures';
import type { YamlValue } from '../yaml-value.value-object';

const WORD_ALPHABET = 'abc-_/.!$@*: 0{}';

const DEEPEST = 3;

const drawWord = (draw: Draw): string => draw.text(WORD_ALPHABET, 8);

const drawScalar = (draw: Draw): YamlValue =>
  draw.pick<() => YamlValue>([
    () => drawWord(draw),
    () => draw.below(200) - 100,
    () => draw.below(2) === 1,
    () => undefined,
  ])();

const drawYamlValue = (draw: Draw, depth = 0): YamlValue => {
  if (depth >= DEEPEST) {
    return drawScalar(draw);
  }

  return draw.pick<() => YamlValue>([
    () => drawScalar(draw),
    () =>
      Array.from(
        {
          length: draw.below(4),
        },
        () => drawYamlValue(draw, depth + 1),
      ),
    () =>
      new Map(
        Array.from(
          {
            length: draw.below(4),
          },
          (): [
            string,
            YamlValue,
          ] => [
            drawWord(draw),
            drawYamlValue(draw, depth + 1),
          ],
        ),
      ),
    () => ({
      tag: draw.pick([
        'regex',
        'json',
        'x',
      ]),
      value: drawYamlValue(draw, depth + 1),
    }),
  ])();
};

// Why: a record's reading looks its fields up by name, so a map keyed by its shape's fields reaches past the shape
// check where a map of drawn keys never would.
const drawRecordOf = (draw: Draw, fields: readonly string[]): YamlValue =>
  new Map(
    fields.map(
      (
        field,
      ): [
        string,
        YamlValue,
      ] => [
        field,
        drawYamlValue(draw, 1),
      ],
    ),
  );

export { drawRecordOf, drawYamlValue };
