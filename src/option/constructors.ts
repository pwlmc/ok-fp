import type { Result } from "../result/result.js";
import { NONE } from "./model.js";
import { createOption, type Option } from "./option.js";

/**
 * Creates an {@link Option} that contains a value.
 *
 * Use this to wrap an existing value into an `Option<T>` representing presence
 * (as opposed to `none`, which represents absence).
 *
 * @typeParam T - Type of the wrapped value.
 * @param some - The value to store in the option.
 * @returns An {@link Option} containing the provided value.
 */
export function some<T>(some: T): Option<T> {
  return createOption({ some });
}

/**
 * Creates an {@link Option} representing the absence of a value.
 *
 * @typeParam T - The type of the value that would be contained if present.
 * @returns An {@link Option} in the `None` state.
 *
 * @example
 * ```ts
 * const value = none<number>();
 * ```
 */
export function none<T>(): Option<T> {
  return createOption<T>(NONE);
}

/**
 * Creates an {@link Option} from a nullable value.
 *
 * If {@link nullable} is `null` or `undefined`, returns {@link none}.
 * Otherwise, wraps the provided value in {@link some}.
 *
 * @example
 * fromNullable(0).getOrElse(() => 123); // 0
 * fromNullable(null).toNullable(); // null
 *
 * @typeParam T - The non-null value type to wrap.
 * @param nullable - A value that may be `null` or `undefined`.
 * @returns An {@link Option} that is `Some` when the value is present, otherwise `None`.
 */
export function fromNullable<T>(nullable: null | undefined | T): Option<T> {
  return nullable == null ? none() : some<T>(nullable);
}

/**
 * Creates an {@link Option} from a {@link Result} by extracting the Ok value.
 *
 * If the Result is Ok, returns Some containing the Ok value.
 * If the Result is Err, returns None (discarding the Err value).
 *
 * @typeParam E - The type of the Err value (error type) that will be discarded
 * @typeParam T - The type of the Ok value that will be preserved in the Option
 * @param result - The Result to convert to an Option
 * @returns Some containing the Ok value, or None if the Result was Err
 *
 * @example
 * ```typescript
 * const success = ok(42);
 * fromResult(success) // Some(42)
 *
 * const failure = err("error message");
 * fromResult(failure) // None
 * ```
 */
export function fromResult<T, E>(result: Result<T, E>): Option<T> {
  return result.match(
    (value) => some(value),
    () => none<T>(),
  );
}
