import type { Option } from "../option/option.js";
import type { Result } from "../result/result.js";
import type { Task } from "../task/task.js";
import type { TaskResult } from "../taskResult/taskResult.js";
import { map2 } from "./map2.js";

type FlatMap2Mapper = (first: unknown, second: unknown) => unknown;

type Flattenable = {
  flatten: () => unknown;
};

const combine = map2 as unknown as (
  first: unknown,
  second: unknown,
  mapper: FlatMap2Mapper,
) => Flattenable;

/**
 * Combines two Options with a mapper that returns an Option, then flattens the result.
 */
export function flatMap2<A, B, C>(
  first: Option<A>,
  second: Option<B>,
  mapper: (first: A, second: B) => Option<C>,
): Option<C>;

/**
 * Combines two Results with a mapper that returns a Result, then flattens the result.
 */
export function flatMap2<A, EA, B, EB, C, EC>(
  first: Result<A, EA>,
  second: Result<B, EB>,
  mapper: (first: A, second: B) => Result<C, EC>,
): Result<C, EA | EB | EC>;

/**
 * Runs two Tasks concurrently, maps their values to a Task, then flattens the result.
 */
export function flatMap2<A, B, C>(
  first: Task<A>,
  second: Task<B>,
  mapper: (first: A, second: B) => Task<C>,
): Task<C>;

/**
 * Runs two TaskResults concurrently, maps their Ok values to a TaskResult, then flattens the result.
 */
export function flatMap2<A, EA, B, EB, C, EC>(
  first: TaskResult<A, EA>,
  second: TaskResult<B, EB>,
  mapper: (first: A, second: B) => TaskResult<C, EC>,
): TaskResult<C, EA | EB | EC>;

export function flatMap2(first: unknown, second: unknown, mapper: FlatMap2Mapper): unknown {
  return combine(first, second, mapper).flatten();
}
