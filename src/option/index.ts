import { fromNullable, fromResult } from "./constructors.js";
import { sequence, traverse } from "./helpers.js";
import type { Option as OptionType } from "./option.js";

export * from "./constructors.js";
export * from "./model.js";

export const Option = {
  fromNullable,
  fromResult,
  sequence,
  traverse,
};

export type Option<T> = OptionType<T>;
