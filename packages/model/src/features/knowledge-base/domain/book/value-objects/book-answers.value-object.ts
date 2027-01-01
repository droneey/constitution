/**
 * A rule no marker brings to an edit, with its subject, and whether an entry of it holds it wholly.
 */
interface UnreachedRule {
  readonly about: string;
  readonly isHeldWhole: boolean;
  readonly rule: string;
}

/**
 * What a book answers besides its findings: which rules may overlap,
 * which rules and concepts its markers reach poorly or never, and which MUSTs nothing meters.
 */
interface BookAnswers {
  /** Two rules of one fact type whose subjects are kin: one is the other or a kind of it. */
  readonly candidates: readonly (readonly [
    string,
    string,
  ])[];
  /**
   * The concepts no content marker marks:
   * an edit to them is served with the file as its one location.
   */
  readonly conceptsWithoutContent: readonly string[];
  /** The rules reached on an edit only through path or event markers. */
  readonly reachedWithoutContent: readonly string[];
  /** The MUSTs that read no parameter and that no preset entry holds, whole or in part. */
  readonly unmetered: readonly string[];
  /** The rules no marker reaches on an edit. */
  readonly unreached: readonly UnreachedRule[];
}

export type { BookAnswers, UnreachedRule };
