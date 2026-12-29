import type { AnyObject } from '@ez4/utils';
import type { HttpProviderResponse } from '../types/provider';
import type { HttpHeaders } from '../types/http';

export const getSuccessResponse = (status: number, headers?: HttpHeaders, type?: string, data?: string): HttpProviderResponse => {
  return {
    status,
    headers: {
      ...headers,
      ...(type && {
        ['content-type']: type
      })
    },
    ...(data && {
      body: data
    })
  };
};

export const getErrorResponse = (status: number, error: AnyObject, headers?: HttpHeaders): HttpProviderResponse => {
  return {
    status,
    body: JSON.stringify(error),
    headers: {
      ...headers,
      ['content-type']: 'application/json'
    }
  };
};
