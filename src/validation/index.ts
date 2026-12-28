import { fromOption, fromResult } from "./constructors.js";
import { sequence, traverse } from "./helpers.js";
import type { Validation as ValidationType } from "./validation.js";

export * from "./constructors.js";
export * from "./model.js";

export const Validation = {
  fromResult,
  fromOption,
  sequence,
  traverse,
};

export type Validation<T, E> = ValidationType<T, E>;
