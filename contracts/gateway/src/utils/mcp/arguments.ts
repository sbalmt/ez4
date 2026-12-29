import type { ValidationCustomContext, ValidationCustomHandler } from '@ez4/validator';
import type { AnySchema } from '@ez4/schema';
import type { Http } from '../../services/http/contract';

import { createTransformContext, transform } from '@ez4/transform';
import { createValidatorContext, getErrorDetails, validate } from '@ez4/validator';
import { isAnyArray, isAnyObject } from '@ez4/utils';
import { McpInvalidParamsError } from '@ez4/gateway';

/**
 * Validate and resolve MCP tool arguments.
 *
 * @param input Tool arguments.
 * @param schema Tool arguments schema.
 * @param preferences Tool preferences.
 * @param onCustomValidation Custom validation handler.
 * @returns Returns the validated and transformed arguments.
 */
export const resolveMcpToolArguments = async <T extends Http.JsonBody>(
  input: T | undefined,
  schema: AnySchema,
  preferences?: Http.Preferences,
  onCustomValidation?: ValidationCustomHandler
): Promise<T> => {
  const inputStyle = preferences?.namingStyle;

  const transformContext = createTransformContext({
    convert: false,
    inputStyle
  });

  const useCustomValidation = (value: unknown, context: ValidationCustomContext) => {
    if (isAnyObject(value) || isAnyArray(value)) {
      return onCustomValidation?.(transform(value, context.schema, transformContext), context);
    }

    return onCustomValidation?.(value, context);
  };

  const validationContext = createValidatorContext({
    onCustomValidation: useCustomValidation,
    property: '$arguments',
    inputStyle
  });

  const validationErrors = await validate(input ?? {}, schema, validationContext);

  if (validationErrors.length) {
    throw new McpInvalidParamsError('Malformed tool arguments.', {
      details: getErrorDetails(validationErrors)
    });
  }

  const payload = transform(input ?? {}, schema, transformContext);

  return payload as T;
};
