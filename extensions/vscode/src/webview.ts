import type { AnyActionSignal, AnyWebviewSignal, WebviewResultSignal, WebviewUpdateSignal } from './types/signals';
import type { RequestState } from './webview/types/state';

import { deepEqual, isEmptyObject } from '@ez4/utils';

import { getFirstTab } from './webview/components/tabs';
import { getFieldsPayload, setFieldsSchema } from './webview/components/fields';
import { setSourceLinks } from './webview/components/sources';
import { registerLayout } from './webview/components/layout';
import { getFormState } from './webview/utils/forms';
import { formatTime } from './webview/utils/time';
import { formatPath } from './webview/utils/path';
import { SignalType } from './types/signals';

import {
  setEditorSchema,
  setEditorTheme,
  clearResponseEditor,
  setResponseEditorValue,
  getRequestEditorJson,
  setRequestEditorValue
} from './webview/components/editor';

const vscode = acquireVsCodeApi<AnyActionSignal, RequestState>();
const elements = registerLayout();

const global = {
  updating: false
};

self.onload = () => {
  vscode.postMessage({
    type: SignalType.Ready
  });
};

self.onmessage = ({ data }: MessageEvent<AnyWebviewSignal>) => {
  switch (data.type) {
    case SignalType.WebviewUpdate: {
      handleActionUpdate(data);
      break;
    }

    case SignalType.WebviewResult: {
      handleActionResults(data);
      break;
    }

    case SignalType.WebviewTheme: {
      setEditorTheme(data.name);
      break;
    }
  }
};

self.onchange = () => {
  saveCurrentState();
};

const setUpdatingFunction = <T>(callback: (...parameters: T[]) => void) => {
  return (...parameters: T[]) => {
    try {
      global.updating = true;
      callback(...parameters);
    } finally {
      global.updating = false;
    }
  };
};

const notUpdatingFunction = <T>(callback: (...parameters: T[]) => void) => {
  return (...parameters: T[]) => {
    if (!global.updating) {
      return callback(...parameters);
    }
  };
};

const updateRequestPath = (action: WebviewUpdateSignal['action']) => {
  const { forms, actionPath } = elements;
  const { request } = action;

  const parameters = getFieldsPayload(forms.parametersForm, 'parameters', request?.parameters);

  actionPath.innerHTML = formatPath(action.path, parameters);
};

const handleActionUpdate = setUpdatingFunction(({ action, model }: WebviewUpdateSignal) => {
  const { title, description, sourceLinks, actionType, actionPath, runAction, cancelAction, tabs, forms, editors } = elements;
  const { request, response } = action;

  const localState = vscode.getState();
  const currentState = model?.data ?? localState;

  title.textContent = action.name;
  description.textContent = action.description ?? 'No documentation found.';

  actionType.textContent = action.type.toUpperCase();

  tabs.actionRequest.hidden = !request?.body || isEmptyObject(request.body);

  setFieldsSchema(forms.headersForm, 'headers', request?.headers, currentState?.headers);
  setFieldsSchema(forms.parametersForm, 'parameters', request?.parameters, currentState?.parameters);
  setFieldsSchema(forms.queryForm, 'query', request?.query, currentState?.query);

  updateRequestPath(action);

  setRequestEditorValue(editors.requestEditor, currentState?.body);

  setEditorSchema(editors.responseEditor, response?.body);
  setEditorSchema(editors.requestEditor, request?.body);

  setSourceLinks(sourceLinks, action.sources, (path) => {
    vscode.postMessage({
      type: SignalType.Show,
      path
    });
  });

  if (localState && currentState && !deepEqual(localState, currentState)) {
    clearResponseEditor(editors.responseEditor);
    getFirstTab()?.click();
  }

  if (!localState) {
    actionPath.onclick = () => {
      getFirstTab()?.click();
    };

    forms.parametersForm.oninput = () => {
      updateRequestPath(action);
    };

    editors.requestEditor.onDidChangeModelContent(() => {
      saveCurrentState();
    });

    runAction.onclick = () => {
      runAction.disabled = true;
      cancelAction.disabled = false;
      cancelAction.hidden = false;

      const payload = {
        headers: getFieldsPayload(forms.headersForm, 'headers', request?.headers),
        parameters: getFieldsPayload(forms.parametersForm, 'parameters', request?.parameters),
        query: getFieldsPayload(forms.queryForm, 'query', request?.query),
        body: getRequestEditorJson(editors.requestEditor)
      };

      saveCurrentState();

      vscode.postMessage({
        type: SignalType.Run,
        data: payload
      });
    };

    cancelAction.onclick = () => {
      cancelAction.disabled = true;

      vscode.postMessage({
        type: SignalType.Cancel
      });
    };
  }
});

const handleActionResults = setUpdatingFunction(({ success, cancelled, status, time, results }: WebviewResultSignal) => {
  const { runAction, cancelAction, editors, badges, tabs } = elements;

  badges.responseTime.textContent = time ? formatTime(time) : '';
  badges.responseStatus.textContent = status ?? '';

  badges.responseStatus.classList.remove('response-error', 'response-success');

  if (!cancelled) {
    badges.responseStatus.classList.add(success ? 'response-success' : 'response-error');
  }

  if (results) {
    tabs.actionResponse.click();
  }

  setResponseEditorValue(editors.responseEditor, results);

  runAction.disabled = false;
  cancelAction.hidden = true;
});

const saveCurrentState = notUpdatingFunction(() => {
  if (!global.updating) {
    const { forms, editors } = elements;

    const state = {
      headers: getFormState(forms.headersForm),
      parameters: getFormState(forms.parametersForm),
      query: getFormState(forms.queryForm),
      body: editors.requestEditor.getValue()
    };

    vscode.setState(state);

    vscode.postMessage({
      type: SignalType.Store,
      data: state
    });
  }
});
