import '@total-typescript/ts-reset';

// Why: TypeScript 7.1's es2026 library declares `JSON.parse(text, reviver?): any` in a global
// augmentation, which merges ahead of ts-reset's overload; this one, declared after it, wins again.
declare global {
  interface JSON {
    parse(text: string, reviver?: (this: unknown, key: string, value: unknown) => unknown): unknown;
  }
}
