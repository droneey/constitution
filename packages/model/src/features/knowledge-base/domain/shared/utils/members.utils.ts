// Why: `includes` on a list of some of a set's members refuses a value of the whole set, so the list is read as values.
const checkIsMember = <T>(members: readonly T[], candidate: unknown): candidate is T => {
  const values: readonly unknown[] = members;

  return values.includes(candidate);
};

const checkIsStrictSubset = <T>(a: ReadonlySet<T>, b: ReadonlySet<T>): boolean =>
  a.size < b.size &&
  [
    ...a,
  ].every((member) => b.has(member));

const mapById = <
  T extends {
    readonly id: string;
  },
>(
  records: readonly T[],
): ReadonlyMap<T['id'], T> =>
  new Map(
    records.map((record) => [
      record.id,
      record,
    ]),
  );

export { checkIsMember, checkIsStrictSubset, mapById };
