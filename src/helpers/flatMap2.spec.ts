import { describe, expect, it, vi } from "vitest";
import { none, some } from "../option/constructors.js";
import { err, ok } from "../result/constructors.js";
import { task } from "../task/constructors.js";
import { taskErr, taskOk } from "../taskResult/constructors.js";
import { flatMap2 } from "./flatMap2.js";

describe("flatMap2", () => {
  it("should combine and flatten Options", () => {
    expect(flatMap2(some(2), some(3), (a, b) => some(a * b)).toNullable()).toBe(6);

    const mapper = vi.fn(() => some(0));
    expect(flatMap2(none<number>(), some(3), mapper).toNullable()).toBeNull();
    expect(mapper).not.toHaveBeenCalled();
  });

  it("should combine and flatten Results", () => {
    expect(flatMap2(ok(2), ok(3), (a, b) => ok(a * b)).toObject()).toEqual({
      ok: true,
      value: 6,
    });

    const mapper = vi.fn(() => ok(0));
    expect(flatMap2(err("first"), ok(3), mapper).toObject()).toEqual({
      ok: false,
      error: "first",
    });
    expect(mapper).not.toHaveBeenCalled();
  });

  it("should combine and flatten Tasks", async () => {
    const result = flatMap2(task(2), task(3), (a, b) => task(a * b));

    expect(await result.run()).toBe(6);
  });

  it("should combine and flatten TaskResults", async () => {
    const result = flatMap2(taskOk(2), taskOk(3), (a, b) => taskOk(a * b));
    expect((await result.run()).toObject()).toEqual({ ok: true, value: 6 });

    const mapper = vi.fn(() => taskOk(0));
    const failed = flatMap2(taskErr<string, number>("first"), taskOk(3), mapper);
    expect((await failed.run()).toObject()).toEqual({
      ok: false,
      error: "first",
    });
    expect(mapper).not.toHaveBeenCalled();
  });
});
