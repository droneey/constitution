/**
 * Settles a synced file's next text against its text now: a file that differs only by the end of line its checkout
 * turned `\n` into, git's `core.autocrlf`, holds what a write gives, so it keeps its bytes and is no difference.
 */
const settle = (now: string | undefined, next: string | undefined): string | undefined =>
  now !== undefined && next !== undefined && now !== next && now.replaceAll('\r\n', '\n') === next
    ? now
    : next;

const SyncedText = {
  settle,
};

export { SyncedText };
