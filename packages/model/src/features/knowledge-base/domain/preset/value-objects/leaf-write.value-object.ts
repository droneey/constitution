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

const checkClashes = (a: LeafWrite, b: LeafWrite): boolean =>
  !(
    checkHolds({
      holder: a,
      other: b,
    }) ||
    checkHolds({
      holder: b,
      other: a,
    })
  );

type WritePair<TWrite> = readonly [
  TWrite,
  TWrite,
];

interface ClashOrder<TWrite> {
  readonly compare: (a: TWrite, b: TWrite) => number;
  readonly writeKey: (pair: WritePair<TWrite>) => string;
}

const listClashes = <TWrite extends LeafWrite>(
  writes: readonly TWrite[],
  { compare, writeKey }: ClashOrder<TWrite>,
): readonly WritePair<TWrite>[] => {
  const clashes = new Map<string, WritePair<TWrite>>();

  for (const a of writes) {
    for (const b of writes.filter((other) => checkClashes(a, other))) {
      const pair: WritePair<TWrite> =
        // Stryker disable next-line EqualityOperator: two writes that compare equal give one finding either way round
        compare(a, b) > 0
          ? [
              b,
              a,
            ]
          : [
              a,
              b,
            ];

      clashes.getOrInsert(writeKey(pair), pair);
    }
  }

  return [
    ...clashes.values(),
  ];
};

const LeafWrite = {
  checkClashes,
  findHolder: <TWrite extends LeafWrite>(writes: readonly TWrite[]): TWrite | undefined =>
    writes.find((holder) =>
      writes.every((other) =>
        checkHolds({
          holder,
          other,
        }),
      ),
    ),
  listClashes,
};

export { LeafWrite };
