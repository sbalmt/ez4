import type { HttpHeaders, HttpQuery } from './http';

export type ProviderOptions = HttpProviderOptions | WsProviderOptions;

export type HttpProviderHandler = (request: HttpProviderRequest) => Promise<HttpProviderResponse | void> | HttpProviderResponse | void;

export type HttpProviderCors = boolean | HttpProviderCorsOptions;

export type HttpProviderCorsOptions = {
  allowOrigins: string[];
  allowMethods?: string[];
  allowCredentials?: boolean;
  exposeHeaders?: string[];
  allowHeaders?: string[];
  maxAge?: number;
};

export const enum ProviderType {
  Http = 'http',
  Ws = 'ws'
}

export type HttpProviderOptions = {
  type: ProviderType.Http;
  requestHandler: HttpProviderHandler;
  cors?: HttpProviderCors;
};

export type WsProviderOptions = {
  type: ProviderType.Ws;
  connectHandler: (connection: WsProviderConnection) => Promise<void> | void;
  messageHandler: (message: WsProviderMessage) => Promise<string | void> | string | void;
  disconnectHandler: (connection: WsProviderConnection) => Promise<void> | void;
};

export type HttpProviderRequest = {
  path: string;
  method: string;
  headers?: HttpHeaders;
  query?: HttpQuery;
  body?: Buffer | string;
};

export type HttpProviderResponse = {
  status: number;
  headers?: HttpHeaders;
  body?: Buffer | string;
};

export type WsProviderClient = {
  readonly id: string;
  readonly live: boolean;
  write: (data: string) => void;
  close(): Promise<void>;
};

export type WsProviderConnection = {
  id: string;
  headers: HttpHeaders;
  query?: HttpQuery;
};

export type WsProviderMessage = {
  client: WsProviderClient;
  body: Buffer;
};
