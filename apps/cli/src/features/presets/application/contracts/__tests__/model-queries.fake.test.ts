import { createBookQueriesFake, createModelQueriesFake } from './model-queries.fake';
import { runBookQueriesSuite, runModelQueriesSuite } from './model-queries.suite';

runModelQueriesSuite({
  modelQueries: createModelQueriesFake(),
  name: 'the model queries fake',
});

runBookQueriesSuite({
  bookQueries: createBookQueriesFake(),
  name: 'the book queries fake',
});
