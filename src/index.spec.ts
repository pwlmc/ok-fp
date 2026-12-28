import { describe, expect, it } from "vitest";
import type {
  Option as OptionType,
  Result as ResultType,
  TaskResult as TaskResultType,
  Task as TaskType,
  Validation as ValidationType,
} from "./index.js";
import {
  err,
  invalid,
  none,
  Option,
  ok,
  Result,
  some,
  Task,
  TaskResult,
  task,
  taskOk,
  Validation,
  valid,
} from "./index.js";

describe("public API", () => {
  it("should expose free constructors", async () => {
    const option: OptionType<number> = some(1);
    const result: ResultType<number, string> = ok(1);
    const taskValue: TaskType<number> = task(1);
    const taskResultValue: TaskResultType<number, never> = taskOk(1);
    const validation: ValidationType<number, never> = valid(1);

    expect(option.toNullable()).toBe(1);
    expect(result.toObject()).toEqual({ ok: true, value: 1 });
    expect(await taskValue.run()).toBe(1);
    expect((await taskResultValue.run()).toObject()).toEqual({
      ok: true,
      value: 1,
    });
    expect(validation.toObject()).toEqual({ ok: true, value: 1 });
    expect(none().toNullable()).toBe(null);
    expect(err("error").toObject()).toEqual({
      ok: false,
      error: "error",
    });
    expect(invalid("error").toObject()).toEqual({
      ok: false,
      errors: ["error"],
    });
    expect(Task).not.toHaveProperty("of");
    expect(TaskResult).not.toHaveProperty("of");
    expect(TaskResult).not.toHaveProperty("error");
    expect(TaskResult).not.toHaveProperty("value");
    expect(Option).not.toHaveProperty("some");
    expect(Option).not.toHaveProperty("none");
    expect(Result).not.toHaveProperty("error");
    expect(Result).not.toHaveProperty("value");
    expect(Validation).not.toHaveProperty("valid");
    expect(Validation).not.toHaveProperty("invalid");
  });

  it("should expose scoped sequence operations", () => {
    expect(Option.sequence([some(1), some(2)]).toNullable()).toEqual([1, 2]);
    expect(Result.sequence([ok(1), ok(2)]).toObject()).toEqual({
      ok: true,
      value: [1, 2],
    });
    expect(Validation.sequence([valid(1), valid(2)]).toObject()).toEqual({
      ok: true,
      value: [1, 2],
    });
  });
});
