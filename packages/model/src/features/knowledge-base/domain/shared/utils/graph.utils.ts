const listReachedNodes = <T>(
  start: Iterable<T>,
  next: (node: T) => Iterable<T> | undefined,
): Set<T> => {
  const seen = new Set(
    [
      ...start,
    ].flatMap((node) => [
      ...(next(node) ?? []),
    ]),
  );

  // Why: a set's loop visits a member added while it runs, and never adds one twice,
  // so the loop ends.
  for (const node of seen) {
    for (const reached of next(node) ?? []) {
      seen.add(reached);
    }
  }

  return seen;
};

export { listReachedNodes };
