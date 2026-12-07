interface FailureInput<TFailure extends Error> {
  readonly call: () => unknown;
  readonly kind: abstract new (...args: never[]) => TFailure;
}

const catchFailure = async <TFailure extends Error>(
  input: FailureInput<TFailure>,
): Promise<TFailure | undefined> => {
  try {
    await input.call();
  } catch (error) {
    if (!(error instanceof input.kind)) {
      throw error;
    }

    return error;
  }

  return undefined;
};

export { catchFailure };
