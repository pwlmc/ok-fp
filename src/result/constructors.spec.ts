import { describe, expect, it } from "vitest";
import { none, some } from "../option/constructors.js";
import { err, fromNullable, fromOption, ok, tryCatch } from "./constructors.js";

describe("result constructors", () => {
  describe("err", () => {
    it("should create result with error value", () => {
      const error = new Error("test error");
      const result = err(error);
      expect(result.toObject()).toEqual({
        ok: false,
        error,
      });
    });
  });

  describe("ok", () => {
    it("should create result with ok value", () => {
      const result = ok(2);
      expect(result.toObject()).toEqual({
        ok: true,
        value: 2,
      });
    });
  });

  describe("fromNullable", () => {
    it("should create ok value when value is not null nor undefined", () => {
      const result = fromNullable(2, () => {});
      expect(result.toObject()).toEqual(ok(2).toObject());
    });

    it("should create error value when value is null nor undefined", () => {
      const error = new Error("test error");
      const result1 = fromNullable(null, () => error);
      const result2 = fromNullable(undefined, () => error);

      expect(result1.toObject()).toEqual(err(error).toObject());
      expect(result2.toObject()).toEqual(err(error).toObject());
    });
  });

  describe("tryCatch", () => {
    it("should create ok value when function returns a result", () => {
      const result = tryCatch(() => 2);

      expect(result.toObject()).toEqual(ok(2).toObject());
    });

    it("should map a thrown value when onThrow is provided", () => {
      const result = tryCatch(
        () => {
          throw new Error("test error");
        },
        (err) => String(err),
      );

      expect(result.toObject()).toEqual(err("Error: test error").toObject());
    });

    it("should preserve a thrown value when onThrow is omitted", () => {
      const error = { code: "test" };
      const result = tryCatch(() => {
        throw error;
      });

      expect(result.toObject()).toEqual(err(error).toObject());
    });
  });

  describe("fromOption", () => {
    it("should create ok value from some option", () => {
      const result = fromOption(some(2), () => {});
      expect(result.toObject()).toEqual(ok(2).toObject());
    });

    it("should create error value from none option", () => {
      const error = new Error("test error");
      const result = fromOption(none(), () => error);
      expect(result.toObject()).toEqual(err(error).toObject());
    });
  });
});
