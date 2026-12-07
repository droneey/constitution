import type { Transport } from '../served-json.utils';

type Served = Readonly<
  Record<
    string,
    {
      body: unknown;
      status: number;
    }
  >
>;

export const createServingTransport =
  (served: Served): Transport =>
  (address, init) => {
    const answer = served[address] ?? {
      body: 'Not Found',
      status: 404,
    };

    return init.signal.aborted
      ? Promise.reject(init.signal.reason)
      : Promise.resolve(
          new Response(
            typeof answer.body === 'string' ? answer.body : JSON.stringify(answer.body),
            {
              status: answer.status,
            },
          ),
        );
  };

export const hangTransport: Transport = (_address, init) =>
  new Promise((_resolve, reject) => {
    init.signal.throwIfAborted();
    init.signal.addEventListener('abort', () => reject(init.signal.reason));
  });

export const createFailingTransport =
  (error: Error): Transport =>
  () =>
    Promise.reject(error);
