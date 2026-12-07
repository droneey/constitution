import { createImportGraphFake } from './import-graph.fake.ts';
import { runImportGraphSuite } from './import-graph.suite.ts';

runImportGraphSuite({
  createGraph: () =>
    createImportGraphFake({
      'src/__tests__/order.test.ts': [
        'src/order.ts',
      ],
      'src/order.ts': [
        'src/price.ts',
      ],
    }),
  implementationName: 'the fake',
});
