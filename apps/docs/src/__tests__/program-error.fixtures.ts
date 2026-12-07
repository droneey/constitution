import { ProgramError } from '#/kernel/errors';

export const awaitFailure = (read: Promise<unknown>): Promise<unknown> =>
  read.then(
    () => undefined,
    (error: unknown) =>
      error instanceof ProgramError
        ? {
            cause: error.cause instanceof Error ? error.cause.name : error.cause,
            code: error.code,
            details: error.details,
          }
        : error,
  );
