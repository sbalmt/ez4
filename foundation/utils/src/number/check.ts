/**
 * Determines whether or not the given value is a valid number.
 *
 * @param value Value to check.
 * @returns Returns `true` for a valid number, `false` otherwise.
 */
export const isAnyNumber = (value: unknown): value is number => {
  return typeof value === 'number' && !Number.isNaN(value);
};

/**
 * Determines whether or not the given value is a safe integer.
 *
 * @param value Value to check.
 * @returns Returns `true` for a safe integer, `false` otherwise.
 */
export const isAnyInteger = (value: unknown): value is number => {
  return typeof value === 'number' && Number.isSafeInteger(value);
};
