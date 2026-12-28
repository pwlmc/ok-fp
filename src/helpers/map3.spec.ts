import { describe, expect, it, vi } from "vitest";
import { none, some } from "../option/constructors.js";
import { err, ok } from "../result/constructors.js";
import { invalid, valid } from "../validation/constructors.js";
import { map3 } from "./map3.js";

describe("map3", () => {
  describe("Option", () => {
    it("should map some values", () => {
      const a = some(2);
      const b = some(3);
      const c = some(4);
      const d = map3(a, b, c, (a, b, c) => a * b * c);
      expect(d.toNullable()).toBe(24);
    });

    it("should not call the mapper and return none when one of the values is none", () => {
      const mapper = vi.fn();
      for (const opts of [
        [none<number>(), some(3), some(4)],
        [some(2), none<number>(), some(4)],
        [some(2), some(3), none<number>()],
      ]) {
        const [a, b, c] = opts;
        const d = map3(a!, b!, c!, mapper);
        expect(d.toNullable()).toBe(null);
        expect(mapper).not.toBeCalled();
      }
    });
  });

  describe("Result", () => {
    it("should map ok values", () => {
      const a = ok(2);
      const b = ok(3);
      const c = ok(4);
      const d = map3(a, b, c, (a, b, c) => a * b * c);
      expect(d.toObject()).toEqual(ok(24).toObject());
    });

    it("should not call the mapper and return error when one of the values is error", () => {
      const mapper = vi.fn();
      const error = new Error("test error");
      for (const results of [
        [err<Error, number>(error), ok<number, Error>(3), ok<number, Error>(4)],
        [ok<number, Error>(2), err<Error, number>(error), ok<number, Error>(4)],
        [ok<number, Error>(2), ok<number, Error>(3), err<Error, number>(error)],
      ]) {
        const [a, b, c] = results;
        const d = map3(a!, b!, c!, mapper);
        expect(d.toObject()).toEqual(err(error).toObject());
        expect(mapper).not.toBeCalled();
      }
    });
  });

  describe("Validation", () => {
    it("should map valid values", () => {
      const result = map3(valid(2), valid(3), valid(4), (a, b, c) => a + b + c);
      expect(result.toObject()).toEqual({ ok: true, value: 9 });
    });

    it("should accumulate all errors when all are invalid", () => {
      const mapper = vi.fn();
      const result = map3(
        invalid<string, number>("e1"),
        invalid<string, number>("e2"),
        invalid<string, number>("e3"),
        mapper,
      );
      expect(result.toObject()).toEqual({
        ok: false,
        errors: ["e1", "e2", "e3"],
      });
      expect(mapper).not.toBeCalled();
    });

    it("should accumulate errors from multiple invalid values", () => {
      const mapper = vi.fn();
      const result = map3(
        invalid<string, number>("e1"),
        valid<number, string>(2),
        invalid<string, number>("e3"),
        mapper,
      );
      expect(result.toObject()).toEqual({
        ok: false,
        errors: ["e1", "e3"],
      });
      expect(mapper).not.toBeCalled();
    });
  });
});
