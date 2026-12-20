import { tryRegisterProvider } from '@ez4/aws-common';

import { getParameterHandler } from './handler';
import { ParameterServiceType } from './types';

export const registerParameterProvider = () => {
  tryRegisterProvider(ParameterServiceType, getParameterHandler());
};
