import type { Result } from "../result/result.js";

export type TaskResultValue<T, E> = () => Promise<Result<T, E>>;
