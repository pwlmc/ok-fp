import { fromPromise, fromResult, fromTask } from "./constructors.js";
import { allTaskResults } from "./helpers.js";
import type { TaskResult as TaskResultType } from "./taskResult.js";

export * from "./constructors.js";
export * from "./helpers.js";
export type { TaskResultValue } from "./model.js";

export const TaskResult = {
  fromResult,
  fromPromise,
  fromTask,
  all: allTaskResults,
};

export type TaskResult<T, E> = TaskResultType<T, E>;
