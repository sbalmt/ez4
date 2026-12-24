import type { ManifestAction } from '@ez4/project/library';
import type { ObjectSchema } from '@ez4/schema';
import type { AnyObject } from '@ez4/utils';
import type { ModelData } from '../services/models';

export const enum SignalType {
  WebviewUpdate = 'wv-update',
  WebviewResult = 'wv-result',
  WebviewTheme = 'wv-theme',
  Store = 'store',
  Ready = 'ready',
  Show = 'show',
  Run = 'run',
  Cancel = 'cancel'
}

export type AnyWebviewSignal = WebviewUpdateSignal | WebviewResultSignal | WebviewThemeSignal;

export type AnyActionSignal = ReadySignal | StoreSignal | ShowSignal | RunSignal | CancelSignal;

export type WebviewUpdateSignal = {
  type: SignalType.WebviewUpdate;
  action: ManifestAction<ObjectSchema>;
  model?: ModelData;
};

export type WebviewResultSignal = {
  type: SignalType.WebviewResult;
  success: boolean;
  cancelled?: boolean;
  results?: string;
  status?: string;
  time?: number;
};

export type WebviewThemeSignal = {
  type: SignalType.WebviewTheme;
  name: string;
};

export type ReadySignal = {
  type: SignalType.Ready;
};

export type StoreSignal = {
  type: SignalType.Store;
  data: AnyObject;
};

export type ShowSignal = {
  type: SignalType.Show;
  path: string;
};

export type RunSignal = {
  type: SignalType.Run;
  data: RunData;
};

export type CancelSignal = {
  type: SignalType.Cancel;
};

export type RunData = {
  headers?: Record<string, string>;
  parameters?: Record<string, string>;
  query?: Record<string, string>;
  body?: AnyObject | string;
};
