---
level: must
fact-type: run-executes-artefact
about:
  role: artefact
  concept: case
with: []
tightens: null
---

Every unit or **integration spec**
that drives the Nest **server** builds it from the root's **module** with
`Test.createTestingModule`.
It never assembles **modules** of its own for it.
Every Nest **spec** that builds its app with `Test.createTestingModule` runs its `init()`
and `close()` inside its **case**.

## Why

An app a case leaves open keeps its connections and timers for the next case,
which then passes or fails by what ran before it, and keeps the runner from ending.

## Examples

```ts title="Avoid"
let app: INestApplication;

beforeAll(async () => {
  const moduleRef = await Test.createTestingModule({ imports: [RootModule] }).compile();
  app = moduleRef.createNestApplication();
  await app.init();
});

test('should list the orders', async () => {
  // Act
  const response = await request(app.getHttpServer()).get('/orders');

  // Assert
  expect(response.status).toBe(200);
});
```

```ts title="Prefer"
test('should list the orders', async () => {
  // Arrange
  const moduleRef = await Test.createTestingModule({ imports: [RootModule] }).compile();
  const nest = moduleRef.createNestApplication();
  await using app = Object.assign(nest, { [Symbol.asyncDispose]: () => nest.close() });

  await app.init();

  // Act
  const response = await request(app.getHttpServer()).get('/orders');

  // Assert
  expect(response.status).toBe(200);
});
```
