import { ServedJsonStatus } from './served-json.constants';

interface Issue {
  readonly path: readonly PropertyKey[];
}

type Transport = (
  address: string,
  init: {
    signal: AbortSignal;
  },
) => Promise<Response>;

interface ServedJsonRead {
  readonly address: string;
  readonly signal: AbortSignal;
  readonly timeoutMs: number;
  readonly transport: Transport;
}

type ServedJson =
  | {
      readonly status: ServedJsonStatus.Read;
      readonly value: unknown;
    }
  | {
      readonly cause: unknown;
      readonly status: ServedJsonStatus.NotJson | ServedJsonStatus.Unreachable;
    }
  | {
      readonly httpStatus: number;
      readonly status: ServedJsonStatus.NoFile;
    };

// Why: `fetch` rejects with a `TypeError` when the network fails, and the timeout's signal with a
// `TimeoutError`.
const checkIsUnreachable = (error: unknown): boolean =>
  error instanceof TypeError || (error instanceof DOMException && error.name === 'TimeoutError');

const listProblemPaths = (issues: readonly Issue[]): readonly string[] =>
  issues.map((issue) => issue.path.map(String).join('.'));

const parseJson = (text: string): ServedJson => {
  try {
    return {
      status: ServedJsonStatus.Read,
      value: JSON.parse(text),
    };
  } catch (error) {
    return {
      cause: error,
      status: ServedJsonStatus.NotJson,
    };
  }
};

const parseResponse = async (response: Response): Promise<ServedJson> => {
  if (!response.ok) {
    return {
      httpStatus: response.status,
      status: ServedJsonStatus.NoFile,
    };
  }

  return parseJson(await response.text());
};

/**
 * @throws {DOMException} the caller's reason when the caller aborts the read, or a failure of the
 * transport that is none of the network's
 */
const readServedJson = async ({
  address,
  signal,
  timeoutMs,
  transport,
}: ServedJsonRead): Promise<ServedJson> => {
  try {
    const response = await transport(address, {
      signal: AbortSignal.any([
        signal,
        AbortSignal.timeout(timeoutMs),
      ]),
    });

    return await parseResponse(response);
  } catch (error) {
    if (signal.aborted || !checkIsUnreachable(error)) {
      throw error;
    }

    return {
      cause: error,
      status: ServedJsonStatus.Unreachable,
    };
  }
};

export type { ServedJson, Transport };
export { listProblemPaths, readServedJson };
