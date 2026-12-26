import type { WorkerErrorSignal } from '../types/signal';

type EventPromise = {
  resolve: (data: unknown) => void;
  reject: (error: Error) => void;
};

const ALL_PROMISES = new Map<string, EventPromise>();

export const resolveReply = (id: string, response: unknown) => {
  const promise = ALL_PROMISES.get(id);

  if (promise) {
    ALL_PROMISES.delete(id);
    promise.resolve(response);
  }
};

export const rejectReply = (id: string, error: WorkerErrorSignal['error']) => {
  const promise = ALL_PROMISES.get(id);

  if (promise) {
    const localError = new Error(error.message);

    localError.name = error.name;
    localError.stack = error.stack;

    Object.assign(localError, error.data);

    ALL_PROMISES.delete(id);
    promise.reject(localError);
  }
};

export const waitForReply = (id: string) => {
  return new Promise((resolve, reject) => {
    ALL_PROMISES.set(id, { resolve, reject });
  });
};
