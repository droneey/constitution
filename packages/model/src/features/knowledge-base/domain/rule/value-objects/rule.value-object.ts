/** How a rule binds: `must` always, `should` unless a stated reason leaves it. */
enum Level {
  Must = 'must',
  Should = 'should',
}

interface RuleFacts {
  readonly about: string | undefined;
  readonly factType: string | undefined;
  readonly level: Level;
  readonly parameters: ReadonlySet<string>;
  readonly role: string | undefined;
  readonly rolePosition: number | undefined;
  readonly tightens: ReadonlySet<string>;
}

export type { RuleFacts };
export { Level };
