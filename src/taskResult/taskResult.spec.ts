import { describe, expect, it, vi } from "vitest";
import { err, ok } from "../result/constructors.js";
import { taskErr, taskOk } from "./constructors.js";
import type { TaskResult } from "./taskResult.js";

describe("filterOrElse", () => {
  it("should narrow the value type with a type guard", async () => {
    const te: TaskResult<string, string> = taskOk<string | undefined, string>("a").filterOrElse(
      (v): v is string => v !== undefined,
      () => "missing",
    );
    expect((await te.run()).toObject()).toEqual(ok("a").toObject());
  });

  it("should narrow the value type with an inferred type predicate", async () => {
    const te: TaskResult<string, string> = taskOk<string | undefined, string>(
      undefined,
    ).filterOrElse(
      (v) => v !== undefined,
      () => "missing",
    );
    expect((await te.run()).toObject()).toEqual(err("missing").toObject());
  });

  it("should pass the ok value to onErr", async () => {
    const te = taskOk(2).filterOrElse(
      (n) => n > 3,
      (n) => `${n} is too small`,
    );
    expect((await te.run()).toObject()).toEqual(err("2 is too small").toObject());
  });

  it("should widen the error type to include the onErr error", async () => {
    const te: TaskResult<number, string> = taskOk(5).filterOrElse(
      (n) => n > 3,
      () => "too small",
    );
    expect((await te.run()).toObject()).toEqual(ok(5).toObject());
  });

  it("should keep the ok value when the predicate holds", async () => {
    const te = taskOk<number, string>(5).filterOrElse(
      (n) => n > 3,
      () => "too small",
    );
    expect((await te.run()).toObject()).toEqual(ok(5).toObject());
  });

  it("should produce a error when the predicate fails", async () => {
    const te = taskOk<number, string>(2).filterOrElse(
      (n) => n > 3,
      () => "too small",
    );
    expect((await te.run()).toObject()).toEqual(err("too small").toObject());
  });

  it("should not call the predicate or onErr and preserve error", async () => {
    const predicate = vi.fn(() => true);
    const onErr = vi.fn(() => "other");
    const te = taskErr<string, number>("error").filterOrElse(predicate, onErr);
    expect((await te.run()).toObject()).toEqual(err("error").toObject());
    expect(predicate).not.toHaveBeenCalled();
    expect(onErr).not.toHaveBeenCalled();
  });

  it("should not call onErr when the predicate holds", async () => {
    const onErr = vi.fn(() => "other");
    await taskOk<number, string>(5)
      .filterOrElse(() => true, onErr)
      .run();
    expect(onErr).not.toHaveBeenCalled();
  });
});

describe("taskOk", () => {
  describe("map", () => {
    it("should transform the ok value", async () => {
      const te = taskOk(5).map((x) => x * 2);
      expect((await te.run()).toObject()).toEqual(ok(10).toObject());
    });

    it("should not call the mapper and preserve error", async () => {
      const mapper = vi.fn();
      const error = new Error("test error");
      const te = taskErr(error).map(mapper);
      const result = await te.run();
      expect(result.toObject()).toEqual(err(error).toObject());
      expect(mapper).not.toHaveBeenCalled();
    });

    it("should be composable", async () => {
      const te = taskOk(5)
        .map((x) => x + 1)
        .map((x) => x * 2);
      const result = await te.run();
      expect(result.toObject()).toEqual(ok(12).toObject());
    });
  });

  describe("mapErr", () => {
    it("should transform the error value", async () => {
      const te = taskErr<string, number>("error").mapErr((e) => `mapped: ${e}`);
      const result = await te.run();
      expect(result.toObject()).toEqual(err("mapped: error").toObject());
    });

    it("should not call the mapper and preserve value", async () => {
      const mapper = vi.fn();
      const te = taskOk(42).mapErr(mapper);
      const result = await te.run();
      expect(result.toObject()).toEqual(ok(42).toObject());
      expect(mapper).not.toHaveBeenCalled();
    });
  });

  describe("ap", () => {
    it("should apply a function taskOk to a value taskOk", async () => {
      const add = (x: number) => (y: number) => x + y;
      const result = taskOk(add(5)).ap(taskOk(3));
      expect((await result.run()).toObject()).toEqual(ok(8).toObject());
    });

    it("should return error when function taskOk is error", async () => {
      const error = new Error("fn error");
      const result = taskErr<Error, (n: number) => number>(error).ap(taskOk(3));
      expect((await result.run()).toObject()).toEqual(err(error).toObject());
    });

    it("should return error when arg taskOk is error", async () => {
      const error = new Error("arg error");
      const result = taskOk((n: number) => n * 2).ap(taskErr(error));
      expect((await result.run()).toObject()).toEqual(err(error).toObject());
    });
  });

  describe("zip", () => {
    it("should combine two taskOks into a tuple", async () => {
      const result = taskOk("Alice").zip(taskOk(30));
      expect((await result.run()).toObject()).toEqual(ok(["Alice", 30]).toObject());
    });

    it("should return error when first is error", async () => {
      const error = new Error("test error");
      const result = taskErr(error).zip(taskOk(30));
      expect((await result.run()).toObject()).toEqual(err(error).toObject());
    });

    it("should return error when second is error", async () => {
      const error = new Error("test error");
      const result = taskOk("Alice").zip(taskErr(error));
      expect((await result.run()).toObject()).toEqual(err(error).toObject());
    });
  });

  describe("flatten", () => {
    it("should remove one level of taskOk nesting", async () => {
      const nested = taskOk(taskOk(42));
      const result = await nested.flatten().run();
      expect(result.toObject()).toEqual(ok(42).toObject());
    });

    it("should return error when outer is error", async () => {
      const error = new Error("test error");
      const te = taskErr<Error, TaskResult<number, Error>>(error).flatten();
      expect((await te.run()).toObject()).toEqual(err(error).toObject());
    });

    it("should return error when inner is error", async () => {
      const error = new Error("test error");
      const te = taskOk(taskErr<Error, number>(error)).flatten();
      expect((await te.run()).toObject()).toEqual(err(error).toObject());
    });
  });

  describe("flatMap", () => {
    it("should chain taskOk-returning operations", async () => {
      const result = taskOk(10).flatMap((x) => taskOk(x * 2));
      expect((await result.run()).toObject()).toEqual(ok(20).toObject());
    });

    it("should not call the mapper and preserve error", async () => {
      const mapper = vi.fn();
      const error = new Error("test error");
      const result = await taskErr(error).flatMap(mapper).run();
      expect(result.toObject()).toEqual(err(error).toObject());
      expect(mapper).not.toHaveBeenCalled();
    });

    it("should propagate error returned by mapper", async () => {
      const error = new Error("mapper error");
      const result = await taskOk(5)
        .flatMap(() => taskErr(error))
        .run();
      expect(result.toObject()).toEqual(err(error).toObject());
    });
  });

  describe("tap", () => {
    it("should run the side effect with the ok value and return the same result", async () => {
      const sideEffect = vi.fn();
      const result = await taskOk(42).tap(sideEffect).run();
      expect(sideEffect).toHaveBeenCalledWith(42);
      expect(result.toObject()).toEqual(ok(42).toObject());
    });

    it("should not call the side effect on error", async () => {
      const sideEffect = vi.fn();
      const error = new Error("test error");
      await taskErr(error).tap(sideEffect).run();
      expect(sideEffect).not.toHaveBeenCalled();
    });
  });

  describe("tapErr", () => {
    it("should run the side effect with the error value and return the same result", async () => {
      const sideEffect = vi.fn();
      const error = new Error("test error");
      const result = await taskErr(error).tapErr(sideEffect).run();
      expect(sideEffect).toHaveBeenCalledWith(error);
      expect(result.toObject()).toEqual(err(error).toObject());
    });

    it("should not call the side effect on value", async () => {
      const sideEffect = vi.fn();
      await taskOk(42).tapErr(sideEffect).run();
      expect(sideEffect).not.toHaveBeenCalled();
    });
  });

  describe("match", () => {
    it("should return the mapped ok value as a task", async () => {
      const result = await taskOk(5)
        .match(
          (x) => x * 2,
          () => 0,
        )
        .run();
      expect(result).toBe(10);
    });

    it("should return the mapped error value as a task", async () => {
      const result = await taskErr<string, number>("error")
        .match(
          (x) => `value: ${x}`,
          (e) => `got: ${e}`,
        )
        .run();
      expect(result).toBe("got: error");
    });
  });

  describe("getOrElse", () => {
    it("should return the ok value as a task", async () => {
      const result = await taskOk(42)
        .getOrElse(() => 0)
        .run();
      expect(result).toBe(42);
    });

    it("should return the fallback value on error as a task", async () => {
      const result = await taskErr<string, number>("error")
        .getOrElse(() => 0)
        .run();
      expect(result).toBe(0);
    });
  });

  describe("orElse", () => {
    it("should return the same taskOk and not call fallback when value", async () => {
      const fallback = vi.fn();
      const te = taskOk(42);
      const result = await te.orElse(fallback).run();
      expect(result.toObject()).toEqual(ok(42).toObject());
      expect(fallback).not.toHaveBeenCalled();
    });

    it("should return the fallback taskOk on error", async () => {
      const result = await taskErr<string, number>("error")
        .orElse(() => taskOk(0))
        .run();
      expect(result.toObject()).toEqual(ok(0).toObject());
    });
  });

  describe("run", () => {
    it("should return a Promise", () => {
      const result = taskOk(42).run();
      expect(result).toBeInstanceOf(Promise);
    });

    it("should resolve with a Result", async () => {
      const result = await taskOk(42).run();
      expect(result.toObject()).toEqual(ok(42).toObject());
    });
  });

  describe("functor laws", () => {
    it("should obey the identity law", async () => {
      const id = <T>(x: T) => x;
      const te = taskOk(123);
      const r1 = await te.map(id).run();
      const r2 = await te.run();
      expect(r1.toObject()).toEqual(r2.toObject());
    });

    it("should obey the composition law", async () => {
      const f = (x: number) => x + 1;
      const g = (x: number) => x * 2;
      const te = taskOk(10);
      const r1 = await te.map(f).map(g).run();
      const r2 = await te.map((x) => g(f(x))).run();
      expect(r1.toObject()).toEqual(r2.toObject());
    });
  });

  describe("monad laws", () => {
    it("should obey the error identity law", async () => {
      const f = (x: number): TaskResult<number, never> => taskOk(x * 2);
      const a = 42;
      const r1 = await taskOk(a).flatMap(f).run();
      const r2 = await f(a).run();
      expect(r1.toObject()).toEqual(r2.toObject());
    });

    it("should obey the value identity law", async () => {
      const te = taskOk(7);
      const r1 = await te.flatMap(taskOk).run();
      const r2 = await te.run();
      expect(r1.toObject()).toEqual(r2.toObject());
    });

    it("should obey the associativity law", async () => {
      const f = (x: number): TaskResult<number, never> => taskOk(x * 2);
      const g = (x: number): TaskResult<number, never> => taskOk(x + 1);
      const te = taskOk(5);
      const r1 = await te.flatMap(f).flatMap(g).run();
      const r2 = await te.flatMap((x) => f(x).flatMap(g)).run();
      expect(r1.toObject()).toEqual(r2.toObject());
    });
  });
});
