import type { IsAny, IsNever } from '../common/generics';

/**
 * Given a type `T`, it returns `true` when `T` is a string, otherwise returns `false`.
 */
export type IsString<T> = IsAny<T> extends true ? false : IsNever<T> extends true ? false : NonNullable<T> extends string ? true : false;
