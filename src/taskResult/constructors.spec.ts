import { describe, expect, it, vi } from "vitest";
import { err, ok } from "../result/constructors.js";
import { task } from "../task/constructors.js";
import { fromPromise, fromResult, fromTask, taskErr, taskOk } from "./constructors.js";

describe("taskOk constructors", () => {
  describe("taskOk", () => {
    it("should create a taskOk that resolves with a ok value", async () => {
      const te = taskOk(42);
      expect((await te.run()).toObject()).toEqual(ok(42).toObject());
    });
  });

  describe("taskErr", () => {
    it("should create a taskOk that resolves with a error value", async () => {
      const error = new Error("test error");
      const te = taskErr(error);
      expect((await te.run()).toObject()).toEqual(err(error).toObject());
    });
  });

  describe("fromResult", () => {
    it("should wrap a value result in a taskOk", async () => {
      const result = ok(42);
      const te = fromResult(result);
      expect((await te.run()).toObject()).toEqual(ok(42).toObject());
    });

    it("should wrap a error result in a taskOk", async () => {
      const error = new Error("test error");
      const result = err(error);
      const te = fromResult(result);
      expect((await te.run()).toObject()).toEqual(err(error).toObject());
    });
  });

  describe("fromTask", () => {
    it("should wrap a task value in a value taskOk", async () => {
      const t = task(42);
      const te = fromTask(t);
      expect((await te.run()).toObject()).toEqual(ok(42).toObject());
    });
  });

  describe("fromPromise", () => {
    it("should create a value when promise resolves", async () => {
      const te = fromPromise(() => Promise.resolve(42));
      expect((await te.run()).toObject()).toEqual(ok(42).toObject());
    });

    it("should map a rejected value when onThrow is provided", async () => {
      const te = fromPromise(
        () => Promise.reject(new Error("async error")),
        (err) => String(err),
      );
      expect((await te.run()).toObject()).toEqual(err("Error: async error").toObject());
    });

    it("should preserve a rejected value when onThrow is omitted", async () => {
      const error = { code: "async" };
      const te = fromPromise(() => Promise.reject(error));
      expect((await te.run()).toObject()).toEqual(err(error).toObject());
    });

    it("should turn a synchronous throw into a error", async () => {
      const error = new Error("sync error");
      const te = fromPromise(() => {
        throw error;
      });
      expect((await te.run()).toObject()).toEqual(err(error).toObject());
    });

    it("should map a synchronous throw when onThrow is provided", async () => {
      const te = fromPromise(
        () => {
          throw new Error("sync error");
        },
        (err) => String(err),
      );
      expect((await te.run()).toObject()).toEqual(err("Error: sync error").toObject());
    });

    it("should call the thunk only when run() is called", async () => {
      const fn = vi.fn(() => Promise.resolve(1));
      const te = fromPromise(fn);
      expect(fn).not.toHaveBeenCalled();
      await te.run();
      expect(fn).toHaveBeenCalledOnce();
    });
  });
});
