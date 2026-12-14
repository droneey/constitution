interface BookTerm {
  readonly address: string;
  readonly admitted: readonly string[];
  readonly definition: string;
  readonly kindOf: string;
  readonly place: string;
  readonly preferred: string;
}

export type { BookTerm };
