const buildRefusable = <T>(
  build: () => T,
  isRefusal: (error: unknown) => boolean,
): T | undefined => {
  try {
    return build();
  } catch (error) {
    if (isRefusal(error)) {
      return;
    }

    throw error;
  }
};

export { buildRefusable };
