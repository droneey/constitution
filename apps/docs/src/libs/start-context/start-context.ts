/** @throws {RangeError} when no context is handed, as outside a request Start serves */
const requireStartContext = <TContext>(context: TContext | undefined): TContext => {
  if (context === undefined) {
    // Stryker disable next-line StringLiteral: the message only a person reads
    throw new RangeError('the server entry hands no context to the request');
  }

  return context;
};

export { requireStartContext };
