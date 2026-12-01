interface SyncedChange {
  readonly next: string;
  readonly now: string | undefined;
}

const settle = ({ next, now }: SyncedChange): string =>
  now !== undefined && now.replaceAll('\r\n', '\n') === next ? now : next;

const SyncedText = {
  settle,
};

export { SyncedText };
