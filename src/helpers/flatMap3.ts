import type { Option } from "../option/option.js";
import type { Result } from "../result/result.js";
import type { Task } from "../task/task.js";
import type { TaskResult } from "../taskResult/taskResult.js";
import { map3 } from "./map3.js";

type FlatMap3Mapper = (first: unknown, second: unknown, third: unknown) => unknown;

type Flattenable = {
  flatten: () => unknown;
};

const combine = map3 as unknown as (
  first: unknown,
  second: unknown,
  third: unknown,
  mapper: FlatMap3Mapper,
) => Flattenable;

/**
 * Combines three Options with a mapper that returns an Option, then flattens the result.
 */
export function flatMap3<A, B, C, D>(
  first: Option<A>,
  second: Option<B>,
  third: Option<C>,
  mapper: (first: A, second: B, third: C) => Option<D>,
): Option<D>;

/**
 * Combines three Results with a mapper that returns a Result, then flattens the result.
 */
export function flatMap3<A, EA, B, EB, C, EC, D, ED>(
  first: Result<A, EA>,
  second: Result<B, EB>,
  third: Result<C, EC>,
  mapper: (first: A, second: B, third: C) => Result<D, ED>,
): Result<D, EA | EB | EC | ED>;

/**
 * Runs three Tasks concurrently, maps their values to a Task, then flattens the result.
 */
export function flatMap3<A, B, C, D>(
  first: Task<A>,
  second: Task<B>,
  third: Task<C>,
  mapper: (first: A, second: B, third: C) => Task<D>,
): Task<D>;

/**
 * Runs three TaskResults concurrently, maps their Ok values to a TaskResult, then flattens the result.
 */
export function flatMap3<A, EA, B, EB, C, EC, D, ED>(
  first: TaskResult<A, EA>,
  second: TaskResult<B, EB>,
  third: TaskResult<C, EC>,
  mapper: (first: A, second: B, third: C) => TaskResult<D, ED>,
): TaskResult<D, EA | EB | EC | ED>;

export function flatMap3(
  first: unknown,
  second: unknown,
  third: unknown,
  mapper: FlatMap3Mapper,
): unknown {
  return combine(first, second, third, mapper).flatten();
}
