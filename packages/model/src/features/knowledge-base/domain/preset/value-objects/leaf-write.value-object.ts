import { checkIsStrictSubset } from '../../shared/utils';

interface LeafWrite {
  readonly conditions: ReadonlySet<string>;
  readonly value: string;
}

// Why: the more specific record holds a leaf another writes apart,
// as the most specific unordered value does.
const checkHolds = ({
  holder,
  other,
}: {
  readonly holder: LeafWrite;
  readonly other: LeafWrite;
}): boolean =>
  holder.value === other.value ||
  checkIsStrictSubset({
    subset: other.conditions,
    superset: holder.conditions,
  });

const LeafWrite = {
  checkClashes: (a: LeafWrite, b: LeafWrite): boolean =>
    !(
      checkHolds({
        holder: a,
        other: b,
      }) ||
      checkHolds({
        holder: b,
        other: a,
      })
    ),
  findHolder: <TWrite extends LeafWrite>(writes: readonly TWrite[]): TWrite | undefined =>
    writes.find((holder) =>
      writes.every((other) =>
        checkHolds({
          holder,
          other,
        }),
      ),
    ),
};

export { LeafWrite };
