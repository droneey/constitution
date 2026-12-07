interface NamedVariablesInput {
  readonly environment: Readonly<Record<string, string | undefined>>;
  readonly names: readonly string[];
}

const selectNamedVariables = (input: NamedVariablesInput): Readonly<Record<string, string>> =>
  Object.fromEntries(
    input.names.flatMap((name) => {
      const variable = input.environment[name];

      return variable === undefined
        ? []
        : [
            [
              name,
              variable,
            ],
          ];
    }),
  );

export { selectNamedVariables };
