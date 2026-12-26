import type { ArraySchema, ObjectSchema, ScalarSchema, UnionSchema, NamingStyle } from '@ez4/schema';
import type { HttpClientRequest, HttpClientResponse } from '../services/http/client';

import { prepareRequestBody, prepareResponseBody } from '@ez4/http';
import { HttpClientTimeoutError } from '@ez4/gateway';
import { isAnyObject } from '@ez4/utils';

import { GatewayDefaults } from '../runtime/constants';
import { getHttpException } from './errors';

export type RequestAuthorization = {
  header: string;
  value: string;
};

export type ClientRequestInput = HttpClientRequest & {
  authorization?: RequestAuthorization;
  responseSchema?: ObjectSchema | UnionSchema | ArraySchema | ScalarSchema;
  bodySchema?: ObjectSchema | UnionSchema | ArraySchema | ScalarSchema;
  namingStyle?: NamingStyle;
};

export const sendClientRequest = async (url: string, method: string, request: ClientRequestInput): Promise<HttpClientResponse> => {
  const { authorization, headers, body, bodySchema, responseSchema, namingStyle, timeout = GatewayDefaults.ClientTimeout } = request;

  const payload = body ? prepareRequestBody(body, bodySchema, namingStyle) : undefined;

  const signal = AbortSignal.timeout(timeout * 1000);

  try {
    const result = await fetch(url, {
      signal,
      method,
      body: payload?.body,
      headers: {
        ...headers,
        ...(authorization && {
          [authorization.header]: authorization.value
        }),
        ...(payload?.json && {
          ['content-type']: 'application/json'
        })
      }
    });

    if (!result.ok) {
      const body = await result.text();
      const error = parseErrorBody(body);

      throw getHttpException(result.status, error.message ?? result.statusText, error.context);
    }

    const response = await result.text();

    return {
      status: result.status,
      headers: Object.fromEntries(result.headers.entries()),
      ...(response && {
        body: prepareResponseBody(response, responseSchema, namingStyle)
      })
    };
  } catch (error) {
    if (signal.aborted) {
      throw new HttpClientTimeoutError();
    }

    throw error;
  }
};

const parseErrorBody = (body: string) => {
  try {
    const error = JSON.parse(body);

    if (isAnyObject(error)) {
      return error;
    }

    return {
      context: {
        error
      }
    };
  } catch {}

  return {
    context: {
      body
    }
  };
};
