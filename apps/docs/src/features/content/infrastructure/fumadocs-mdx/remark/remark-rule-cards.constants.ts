import { Level } from '@droneey/constitution-model';

const LEVEL_LETTERS = {
  [Level.Must]: 'M',
  [Level.Should]: 'S',
} as const satisfies Readonly<Record<Level, string>>;

enum RulePart {
  Why = 'Why',
  Examples = 'Examples',
}

enum ExampleTone {
  Avoid = 'avoid',
  Prefer = 'prefer',
}

const exampleTonesByTitle: ReadonlyMap<string, ExampleTone> = new Map([
  [
    'Avoid',
    ExampleTone.Avoid,
  ],
  [
    'Prefer',
    ExampleTone.Prefer,
  ],
]);

export { ExampleTone, exampleTonesByTitle, LEVEL_LETTERS, RulePart };
