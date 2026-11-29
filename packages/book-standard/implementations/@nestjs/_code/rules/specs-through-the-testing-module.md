---
level: must
fact-type: code-reaches-outside-system
about: {role: code, concept: spec}
with: []
tightens: server-spec-runs-in-process
---

Every unit or **integration spec** that drives the Nest **server** builds it from the root's **module** with `Test.createTestingModule`. It sends its **requests** in the **spec**'s **process**, by `app.inject()` where the HTTP **library** Nest runs on offers it, or by supertest on `app.getHttpServer()`. Exempt: an **end-to-end spec**, and a **spec** that proves the **server**'s own start or stop.

## Why

A spec that assembles its own modules proves another program than the one that ships.

## Examples

```ts title="Avoid"
test('should list the orders', async () => {
  // Arrange
  const app = express().use(createOrdersRouter(new OrderRepositoryFake()));

  // Act
  const response = await request(app).get('/orders');

  // Assert
  expect(response.status).toBe(200);
});
```

```ts title="Prefer"
test('should list the orders', async () => {
  // Arrange
  const moduleRef = await Test.createTestingModule({ imports: [RootModule] }).compile();
  const nest = moduleRef.createNestApplication<NestFastifyApplication>(new FastifyAdapter());
  await using app = Object.assign(nest, { [Symbol.asyncDispose]: () => nest.close() });

  await app.init();

  // Act
  const response = await app.inject({ method: 'GET', url: '/orders' });

  // Assert
  expect(response.statusCode).toBe(200);
});
```
