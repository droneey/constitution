const buildRefusable = <T>(
  build: () => T,
  checkIsRefusal: (error: unknown) => boolean,
): T | undefined => {
  try {
    return build();
  } catch (error) {
    if (checkIsRefusal(error)) {
      return;
    }

    throw error;
  }
};

export { buildRefusable };
