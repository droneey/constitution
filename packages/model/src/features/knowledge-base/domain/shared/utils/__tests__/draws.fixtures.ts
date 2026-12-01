interface Draw {
  readonly below: (bound: number) => number;
  readonly pick: <T>(
    items: readonly [
      T,
      ...T[],
    ],
  ) => T;
  readonly text: (alphabet: string, longest: number) => string;
}

const PROPERTY_RUNS = 300;

const COUNTEREXAMPLES_SHOWN = 3;

// Why: a seed the failure names repeats the draws: PROPERTY_SEED=<seed> bun test
const propertySeed = Number(process.env.PROPERTY_SEED ?? '20261126');

// Why: mulberry32, a small generator of 32-bit state, so a seed alone repeats every draw with no library.
const createDraw = (seed: number): Draw => {
  let state = seed >>> 0;

  const listNext = (): number => {
    state = (state + 0x6d_2b_79_f5) >>> 0;

    const first = Math.imul(state ^ (state >>> 15), state | 1);
    const mixed = (first + Math.imul(first ^ (first >>> 7), first | 61)) ^ first;

    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  };

  const drawBelow = (bound: number): number => Math.floor(listNext() * bound);

  return {
    below: drawBelow,
    pick: (items) => items[drawBelow(items.length)] ?? items[0],
    text: (alphabet, longest) =>
      Array.from(
        {
          length: drawBelow(longest + 1),
        },
        () => alphabet.charAt(drawBelow(alphabet.length)),
      ).join(''),
  };
};

const findCounterexamples = <T>(
  drawOne: (draw: Draw) => T,
  checkHolds: (drawn: T) => boolean,
): readonly T[] => {
  const draw = createDraw(propertySeed);

  return Array.from(
    {
      length: PROPERTY_RUNS,
    },
    () => drawOne(draw),
  )
    .filter((drawn) => !checkHolds(drawn))
    .slice(0, COUNTEREXAMPLES_SHOWN);
};

export type { Draw };
export { findCounterexamples, propertySeed };
