import { err, ok } from "../result/constructors.js";
import type { Result } from "../result/result.js";
import type { Task } from "../task/task.js";
import { createTaskResult, type TaskResult } from "./taskResult.js";

export function taskOk<T, E = never>(value: T): TaskResult<T, E> {
  return createTaskResult(() => Promise.resolve(ok<T, E>(value)));
}

export function taskErr<E, T = never>(error: E): TaskResult<T, E> {
  return createTaskResult(() => Promise.resolve(err<E, T>(error)));
}

export function fromResult<T, E>(result: Result<T, E>): TaskResult<T, E> {
  return createTaskResult(() => Promise.resolve(result));
}

export function fromTask<T, E = never>(t: Task<T>): TaskResult<T, E> {
  return createTaskResult(() => t.run().then((value) => ok<T, E>(value)));
}

export function fromPromise<T>(thunk: () => Promise<T>): TaskResult<T, unknown>;
export function fromPromise<T, E>(
  thunk: () => Promise<T>,
  onThrow: (err: unknown) => E,
): TaskResult<T, E>;
export function fromPromise<T, E>(
  thunk: () => Promise<T>,
  onThrow?: (err: unknown) => E,
): TaskResult<T, unknown> {
  return createTaskResult(async () => {
    try {
      return ok<T, unknown>(await thunk());
    } catch (thrown) {
      return err<unknown, T>(onThrow ? onThrow(thrown) : thrown);
    }
  });
}
