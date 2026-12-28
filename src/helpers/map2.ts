import type { Option } from "../option/option.js";
import type { Result } from "../result/result.js";
import type { Task } from "../task/task.js";
import type { TaskResult } from "../taskResult/taskResult.js";
import type { Validation } from "../validation/validation.js";

type Map2Applicative = {
  map: (mapper: (value: unknown) => (value: unknown) => unknown) => {
    ap: (value: unknown) => unknown;
  };
};

type Map2Mapper = (first: unknown, second: unknown) => unknown;

/**
 * Combines two Options using a mapping function.
 * Only applies the mapper if both Options contain values.
 *
 * @param first - First Option to combine
 * @param second - Second Option to combine
 * @param mapper - Function that combines both values
 * @returns Option containing the combined result, or None if either Option is None
 *
 * @example
 * ```typescript
 * map2(some("John"), some("Doe"), (first, last) => `Hi ${first} ${last}!`)
 * // Some("John Doe")
 * ```
 */
export function map2<A, B, C>(
  first: Option<A>,
  second: Option<B>,
  mapper: (first: A, second: B) => C,
): Option<C>;

/**
 * Combines two Results using a mapping function.
 * Returns the mapped result if both Results are Ok, otherwise the first Err.
 *
 * @param first - First Result to combine
 * @param second - Second Result to combine
 * @param mapper - Function to combine both Ok values
 * @returns Result containing the combined result, or the first Err
 *
 * @example
 * ```typescript
 * map2(ok("John"), ok("Doe"), (first, last) => `${first} ${last}`)
 * // Ok("John Doe")
 * ```
 */
export function map2<A, EA, B, EB, C>(
  first: Result<A, EA>,
  second: Result<B, EB>,
  mapper: (first: A, second: B) => C,
): Result<C, EA | EB>;

/**
 * Combines two Validations using a mapping function.
 * If both are Valid, applies the mapper. If any are Invalid, accumulates all errors.
 *
 * @param first - First Validation to combine
 * @param second - Second Validation to combine
 * @param mapper - Function to combine both valid values
 * @returns Validation containing the combined result, or all accumulated errors
 *
 * @example
 * ```typescript
 * map2(valid("John"), valid("Doe"), (first, last) => `${first} ${last}`)
 * // Valid("John Doe")
 * ```
 */
export function map2<A, EA, B, EB, C>(
  first: Validation<A, EA>,
  second: Validation<B, EB>,
  mapper: (first: A, second: B) => C,
): Validation<C, EA | EB>;

/**
 * Combines two Tasks using a mapping function.
 * Runs both Tasks and maps their resolved values.
 *
 * @param first - First Task to combine
 * @param second - Second Task to combine
 * @param mapper - Function that combines both resolved values
 * @returns Task containing the combined result
 */
export function map2<A, B, C>(
  first: Task<A>,
  second: Task<B>,
  mapper: (first: A, second: B) => C,
): Task<C>;

/**
 * Combines two TaskResults using a mapping function.
 * Returns the mapped result if both resolve to Ok, otherwise the first Err.
 *
 * @param first - First TaskResult to combine
 * @param second - Second TaskResult to combine
 * @param mapper - Function to combine both Ok values
 * @returns TaskResult containing the combined result, or the first Err
 */
export function map2<A, EA, B, EB, C>(
  first: TaskResult<A, EA>,
  second: TaskResult<B, EB>,
  mapper: (first: A, second: B) => C,
): TaskResult<C, EA | EB>;

export function map2(first: unknown, second: unknown, mapper: unknown): unknown {
  const applicative = first as Map2Applicative;
  const combine = mapper as Map2Mapper;

  return applicative
    .map((firstValue) => (secondValue) => combine(firstValue, secondValue))
    .ap(second);
}
