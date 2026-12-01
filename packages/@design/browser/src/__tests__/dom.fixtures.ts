// Why: a failed match prints its values, and Bun prints a DOM node by walking its whole document
// and window, which outgrows the memory long before the test's timeout. The generated bun-test
// preload registers Happy DOM before this file runs.
Object.defineProperty(Node.prototype, Bun.inspect.custom, {
  value(this: Node): string {
    return `<${this.nodeName.toLowerCase()}>`;
  },
});
