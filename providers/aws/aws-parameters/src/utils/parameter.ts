import { ParameterType } from '@aws-sdk/client-ssm';
import { SecretType } from '@ez4/vault';

import { InvalidParameterTypeError } from '../parameter/errors';

export const getParameterType = (type: SecretType): ParameterType => {
  switch (type) {
    case SecretType.Secure:
      return ParameterType.SECURE_STRING;

    case SecretType.Raw:
      return ParameterType.STRING;

    default:
      throw new InvalidParameterTypeError(type);
  }
};
