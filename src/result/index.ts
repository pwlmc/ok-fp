import { fromNullable, fromOption, tryCatch } from "./constructors.js";
import { sequence, traverse } from "./helpers.js";
import type { Result as ResultType } from "./result.js";

export * from "./constructors.js";
export type Result<T, E> = ResultType<T, E>;
export * from "./model.js";

export const Result = {
  fromNullable,
  fromOption,
  tryCatch,
  sequence,
  traverse,
};
