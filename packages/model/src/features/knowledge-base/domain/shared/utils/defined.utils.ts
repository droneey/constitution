const requireDefined = <T>(found: T | undefined, defect: string): T => {
  if (found === undefined) {
    throw new Error(defect);
  }

  return found;
};

export { requireDefined };
