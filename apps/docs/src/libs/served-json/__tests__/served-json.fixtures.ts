import type { Transport } from '../served-json.utils';

export const createServingTransport =
  (bodiesByAddress: Readonly<Record<string, unknown>>): Transport =>
  (address, init) => {
    if (init.signal.aborted) {
      return Promise.reject(init.signal.reason);
    }

    if (!Object.hasOwn(bodiesByAddress, address)) {
      return Promise.resolve(
        new Response('Not Found', {
          status: 404,
        }),
      );
    }

    const body = bodiesByAddress[address];

    return Promise.resolve(new Response(typeof body === 'string' ? body : JSON.stringify(body)));
  };

export const hangTransport: Transport = (_address, init) =>
  new Promise((_resolve, reject) => {
    init.signal.throwIfAborted();
    init.signal.addEventListener('abort', () => reject(init.signal.reason));
  });

export const createFailingTransport =
  (error: Error = new TypeError('Failed to fetch')): Transport =>
  () =>
    Promise.reject(error);

export const createFailingOnceTransport = (transport: Transport): Transport => {
  const answers = [
    createFailingTransport(),
  ];

  return (address, init) => (answers.shift() ?? transport)(address, init);
};
