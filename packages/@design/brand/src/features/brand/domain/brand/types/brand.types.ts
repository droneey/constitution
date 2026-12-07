interface Hues {
  readonly from: number;
  readonly to: number;
}

interface Badge {
  readonly label: string | undefined;
  readonly name: string;
  readonly value: string;
}

export type { Badge, Hues };
