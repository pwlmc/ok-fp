import { describe, expect, it, vi } from "vitest";
import { none, some } from "../option/constructors.js";
import { err, ok } from "../result/constructors.js";
import { task } from "../task/constructors.js";
import { taskErr, taskOk } from "../taskResult/constructors.js";
import { flatMap3 } from "./flatMap3.js";

describe("flatMap3", () => {
  it("should combine and flatten Options", () => {
    expect(flatMap3(some(2), some(3), some(4), (a, b, c) => some(a * b * c)).toNullable()).toBe(24);

    const mapper = vi.fn(() => some(0));
    expect(flatMap3(some(2), none<number>(), some(4), mapper).toNullable()).toBeNull();
    expect(mapper).not.toHaveBeenCalled();
  });

  it("should combine and flatten Results", () => {
    expect(flatMap3(ok(2), ok(3), ok(4), (a, b, c) => ok(a * b * c)).toObject()).toEqual({
      ok: true,
      value: 24,
    });

    const mapper = vi.fn(() => ok(0));
    expect(flatMap3(ok(2), err("second"), ok(4), mapper).toObject()).toEqual({
      ok: false,
      error: "second",
    });
    expect(mapper).not.toHaveBeenCalled();
  });

  it("should combine and flatten Tasks", async () => {
    const result = flatMap3(task(2), task(3), task(4), (a, b, c) => task(a * b * c));

    expect(await result.run()).toBe(24);
  });

  it("should combine and flatten TaskResults", async () => {
    const result = flatMap3(taskOk(2), taskOk(3), taskOk(4), (a, b, c) => taskOk(a * b * c));
    expect((await result.run()).toObject()).toEqual({ ok: true, value: 24 });

    const mapper = vi.fn(() => taskOk(0));
    const failed = flatMap3(taskOk(2), taskErr<string, number>("second"), taskOk(4), mapper);
    expect((await failed.run()).toObject()).toEqual({
      ok: false,
      error: "second",
    });
    expect(mapper).not.toHaveBeenCalled();
  });
});
