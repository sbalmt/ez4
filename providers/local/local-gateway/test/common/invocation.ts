import type { ModuleInvocation } from '@ez4/emulator';

export class CustomError extends Error {}

export const makeInvocation = <T>(handler: (request: Record<string, unknown>) => T) => {
  const phases: string[] = [];
  let reportedError: unknown;
  const invocation: ModuleInvocation<T> = {
    request: {},
    context: {},
    begin: async () => {
      phases.push('begin');
    },
    ready: async () => {
      phases.push('ready');
    },
    invoke: async (request) => {
      phases.push('invoke');
      return handler(request);
    },
    done: async () => {
      phases.push('done');
    },
    error: async (error) => {
      phases.push('error');
      reportedError = error;
    },
    end: async () => {
      phases.push('end');
    }
  };

  return { invocation, phases, getReportedError: () => reportedError };
};
