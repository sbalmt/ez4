import type { AnyObject, IsUndefined } from '@ez4/utils';
import type { UndefinedMode } from '../types/mode';
import type { DatabaseEngine, EngineUtils } from './engine';

/**
 * Undefined value mode utilities.
 */
export namespace UndefinedModeUtils {
  /**
   * Get select output fields for the given database engine.
   */
  export type Output<T extends AnyObject, E extends DatabaseEngine, S extends AnyObject = {}> =
    EngineUtils.GetUndefinedMode<E> extends UndefinedMode.Unsupported ? Result<T, S> : T;

  /**
   * Get select output fields with undefined mode unsupported.
   */
  export type Result<T extends AnyObject, S extends AnyObject = {}> = {
    [P in keyof T]-?: ResultProperty<T[P], P extends keyof S ? S[P] : never>;
  };

  type ResultProperty<T, S> = S extends AnyObject
    ? Exclude<ResultValue<T, S>, null | undefined>
    : IsUndefined<T> extends true
      ? Exclude<ResultValue<T, S>, undefined> | null
      : ResultValue<T, S>;

  type ResultValue<T, S> = T extends (infer U)[]
    ? S extends AnyObject
      ? ResultValue<U, S>[]
      : T
    : T extends AnyObject
      ? S extends AnyObject
        ? Result<T, S>
        : T
      : T;
}
