import { ProgramError } from '#/kernel/errors';

export const captureFailure = (act: () => unknown): unknown => {
  try {
    return act();
  } catch (error) {
    if (error instanceof ProgramError) {
      return {
        cause: error.cause instanceof Error ? error.cause.name : error.cause,
        code: error.code,
        details: error.details,
      };
    }

    return error instanceof Error && 'code' in error
      ? {
          code: error.code,
        }
      : error;
  }
};
