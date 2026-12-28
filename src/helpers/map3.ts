import type { Option } from "../option/option.js";
import type { Result } from "../result/result.js";
import type { Task } from "../task/task.js";
import type { TaskResult } from "../taskResult/taskResult.js";
import type { Validation } from "../validation/validation.js";

type Map3Applicative = {
  map: (mapper: (value: unknown) => (value: unknown) => (value: unknown) => unknown) => {
    ap: (value: unknown) => {
      ap: (value: unknown) => unknown;
    };
  };
};

type Map3Mapper = (first: unknown, second: unknown, third: unknown) => unknown;

/**
 * Combines three Options using a mapping function.
 * Only applies the mapper if all three Options contain values.
 *
 * @param first - First Option to combine
 * @param second - Second Option to combine
 * @param third - Third Option to combine
 * @param mapper - Function that combines all three values
 * @returns Option containing the combined result, or None if any Option is None
 *
 * @example
 * ```typescript
 * map3(some(15), some(6), some(2023), (day, month, year) => `${day}/${month}/${year}`)
 * // Some("15/6/2023")
 * ```
 */
export function map3<A, B, C, D>(
  first: Option<A>,
  second: Option<B>,
  third: Option<C>,
  mapper: (first: A, second: B, third: C) => D,
): Option<D>;

/**
 * Combines three Results using a mapping function.
 * Returns the mapped result if all Results are Ok, otherwise the first Err.
 *
 * @param first - First Result to combine
 * @param second - Second Result to combine
 * @param third - Third Result to combine
 * @param mapper - Function to combine all three Ok values
 * @returns Result containing the combined result, or the first Err
 *
 * @example
 * ```typescript
 * map3(ok(1), ok(2), ok(3), (a, b, c) => a + b + c)
 * // Ok(6)
 * ```
 */
export function map3<A, EA, B, EB, C, EC, D>(
  first: Result<A, EA>,
  second: Result<B, EB>,
  third: Result<C, EC>,
  mapper: (first: A, second: B, third: C) => D,
): Result<D, EA | EB | EC>;

/**
 * Combines three Validations using a mapping function.
 * If all are Valid, applies the mapper. If any are Invalid, accumulates all errors.
 *
 * @param first - First Validation to combine
 * @param second - Second Validation to combine
 * @param third - Third Validation to combine
 * @param mapper - Function to combine all three valid values
 * @returns Validation containing the combined result, or all accumulated errors
 *
 * @example
 * ```typescript
 * map3(valid(1), valid(2), valid(3), (a, b, c) => a + b + c)
 * // Valid(6)
 * ```
 */
export function map3<A, EA, B, EB, C, EC, D>(
  first: Validation<A, EA>,
  second: Validation<B, EB>,
  third: Validation<C, EC>,
  mapper: (first: A, second: B, third: C) => D,
): Validation<D, EA | EB | EC>;

/**
 * Combines three Tasks using a mapping function.
 * Runs all three Tasks and maps their resolved values.
 *
 * @param first - First Task to combine
 * @param second - Second Task to combine
 * @param third - Third Task to combine
 * @param mapper - Function that combines all three resolved values
 * @returns Task containing the combined result
 */
export function map3<A, B, C, D>(
  first: Task<A>,
  second: Task<B>,
  third: Task<C>,
  mapper: (first: A, second: B, third: C) => D,
): Task<D>;

/**
 * Combines three TaskResults using a mapping function.
 * Returns the mapped result if all resolve to Ok, otherwise the first Err.
 *
 * @param first - First TaskResult to combine
 * @param second - Second TaskResult to combine
 * @param third - Third TaskResult to combine
 * @param mapper - Function to combine all three Ok values
 * @returns TaskResult containing the combined result, or the first Err
 */
export function map3<A, EA, B, EB, C, EC, D>(
  first: TaskResult<A, EA>,
  second: TaskResult<B, EB>,
  third: TaskResult<C, EC>,
  mapper: (first: A, second: B, third: C) => D,
): TaskResult<D, EA | EB | EC>;

export function map3(first: unknown, second: unknown, third: unknown, mapper: unknown): unknown {
  const applicative = first as Map3Applicative;
  const combine = mapper as Map3Mapper;

  return applicative
    .map(
      (firstValue) => (secondValue) => (thirdValue) => combine(firstValue, secondValue, thirdValue),
    )
    .ap(second)
    .ap(third);
}
