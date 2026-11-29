import { checkIsStrictSubset } from '../../shared/utils';

/** A write of one leaf: the conditions of the record that writes it, and its value in canonical form. */
interface LeafWrite {
  readonly conditions: ReadonlySet<string>;
  readonly value: string;
}

// Why: the more specific record holds a leaf another writes apart, as the most specific unordered value does.
const checkHolds = (a: LeafWrite, b: LeafWrite): boolean =>
  a.value === b.value || checkIsStrictSubset(b.conditions, a.conditions);

const LeafWrite = {
  checkClashes: (a: LeafWrite, b: LeafWrite): boolean => !(checkHolds(a, b) || checkHolds(b, a)),
  findHolder: <TWrite extends LeafWrite>(writes: readonly TWrite[]): TWrite | undefined =>
    writes.find((holder) => writes.every((other) => checkHolds(holder, other))),
};

export { LeafWrite };
