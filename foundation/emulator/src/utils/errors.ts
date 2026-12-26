import { ServiceError } from '@ez4/runtime';
import { Logger } from '@ez4/logger';

const ERROR_BASE_PROPERTIES = new Set(['name', 'message', 'stack']);

export const getErrorData = (error: unknown) => {
  if (error instanceof Error) {
    const errorType = Object.getPrototypeOf(error);
    const errorClass = errorType?.constructor;
    const errorName = errorClass?.name;

    const data = Object.getOwnPropertyNames(error)
      .filter((property) => !ERROR_BASE_PROPERTIES.has(property))
      .map((property) => [property, error[property as keyof Error]]);

    return {
      name: errorName,
      message: error.message,
      stack: error.stack,
      ...(data.length > 0 && {
        data: Object.fromEntries(data)
      })
    };
  }

  return {
    name: 'Error',
    message: String(error)
  };
};

export const logErrorData = (error: unknown) => {
  const context = error instanceof ServiceError ? error.context : undefined;
  const message = String(error);

  message.split('\n').forEach((line) => Logger.error(`${line}`));

  if (context) {
    const lines = JSON.stringify(context, undefined, 2).split('\n');

    lines.forEach((line) => Logger.error(`${line}`));
  }
};
