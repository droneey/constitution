// Why: Stryker acts as no one, so a run carries only its cancellation and the time it has left.
interface CallContext {
  readonly signal: AbortSignal;
  readonly timeoutMs: number;
}

export type { CallContext };
