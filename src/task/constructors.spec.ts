import { describe, expect, it, vi } from "vitest";
import { fromCallback, task } from "./constructors.js";

describe("task constructors", () => {
  describe("task", () => {
    it("should create a task that resolves with the given value", async () => {
      const t = task(42);
      expect(await t.run()).toBe(42);
    });
  });

  describe("fromCallback", () => {
    it("should resolve with the value passed to resolve", async () => {
      const t = fromCallback<string>((resolve) => resolve("hello"));
      expect(await t.run()).toBe("hello");
    });

    it("should resolve when resolve is called asynchronously", async () => {
      const t = fromCallback<number>((resolve) => {
        setTimeout(() => resolve(7), 0);
      });
      expect(await t.run()).toBe(7);
    });

    it("should call the function only when run() is called", async () => {
      const fn = vi.fn((resolve: (v: number) => void) => resolve(1));
      const t = fromCallback(fn);
      expect(fn).not.toHaveBeenCalled();
      await t.run();
      expect(fn).toHaveBeenCalledOnce();
    });

    it("should call the function each time run() is called", async () => {
      const fn = vi.fn((resolve: (v: number) => void) => resolve(1));
      const t = fromCallback(fn);
      await t.run();
      await t.run();
      expect(fn).toHaveBeenCalledTimes(2);
    });
  });
});
