import { err, ok } from "../result/constructors.js";
import { createTaskResult, type TaskResult } from "./taskResult.js";

/**
 * Runs all TaskResults concurrently and collects their Ok values into an array.
 * Short-circuits on the first Err, returning it immediately.
 * Equivalent to `Promise.all` for TaskResults.
 *
 * @param taskResults - Array of TaskResults to run concurrently
 * @returns TaskResult that resolves with an array of all Ok values, or the first Err
 *
 * @example
 * ```typescript
 * await allTaskResults([taskOk(1), taskOk(2), taskOk(3)]).run() // Ok([1, 2, 3])
 * await allTaskResults([taskOk(1), taskErr("err"), taskOk(3)]).run() // Err("err")
 * ```
 */
export function allTaskResults<T, E>(taskResults: TaskResult<T, E>[]): TaskResult<T[], E> {
  return createTaskResult(() =>
    Promise.all(taskResults.map((te) => te.run())).then((results) => {
      const out: T[] = [];
      for (const item of results) {
        const result = item.toObject();
        if (!result.ok) {
          return err<E, T[]>(result.error);
        }
        out.push(result.value);
      }
      return ok<T[], E>(out);
    }),
  );
}
