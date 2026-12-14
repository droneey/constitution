// Why: a copy of the site's own; each program keeps its kernel and libs, and twenty lines cost
// less than a package and an edge of their own.
const memoizeUntilSucceeded = <TValue>(make: () => TValue): (() => TValue) => {
  let made:
    | {
        readonly value: TValue;
      }
    | undefined;

  return (): TValue => {
    if (made === undefined) {
      made = {
        value: make(),
      };

      if (made.value instanceof Promise) {
        made.value.then(undefined, () => {
          made = undefined;
        });
      }
    }

    return made.value;
  };
};

export { memoizeUntilSucceeded };
