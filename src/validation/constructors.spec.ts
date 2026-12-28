import { describe, expect, it } from "vitest";
import { none, some } from "../option/constructors.js";
import { err, ok } from "../result/constructors.js";
import { fromOption, fromResult, invalid, valid } from "./constructors.js";

describe("validation constructors", () => {
  describe("valid", () => {
    it("should create validation with valid value", () => {
      expect(valid(42).toObject()).toEqual({ ok: true, value: 42 });
    });
  });

  describe("invalid", () => {
    it("should create validation with a single error", () => {
      expect(invalid("something went wrong").toObject()).toEqual({
        ok: false,
        errors: ["something went wrong"],
      });
    });
  });

  describe("fromResult", () => {
    it("should create valid from value", () => {
      expect(fromResult(ok(42)).toObject()).toEqual({
        ok: true,
        value: 42,
      });
    });

    it("should create invalid with single error from error", () => {
      const error = new Error("test error");
      expect(fromResult(err(error)).toObject()).toEqual({
        ok: false,
        errors: [error],
      });
    });
  });

  describe("fromOption", () => {
    it("should create valid from some", () => {
      expect(fromOption(some(42), () => "missing").toObject()).toEqual({
        ok: true,
        value: 42,
      });
    });

    it("should create invalid from none", () => {
      expect(fromOption(none(), () => "missing").toObject()).toEqual({
        ok: false,
        errors: ["missing"],
      });
    });
  });
});
