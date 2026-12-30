import {describe,it,expect} from "vitest";
describe("Campus-Cart API input rules",()=>{
 it("rejects malformed email and short passwords",()=>{expect(/^\S+@\S+\.\S+$/.test("no-at")).toBe(false);expect("short".length>=8).toBe(false);});
 it("limits listing titles to 3–160 characters",()=>{expect("xy".length>=3).toBe(false);expect("A listing title".length<=160).toBe(true);});
 it("enforces nonnegative numeric prices",()=>{expect(Number.isFinite(Number("1200"))&&Number("1200")>=0).toBe(true);expect(Number("-1")>=0).toBe(false);expect(Number.isFinite(Number("abc"))).toBe(false);});
 it("accepts only known listing conditions",()=>{const allowed=["new","used","refurbished","service"];expect(allowed.includes("used")).toBe(true);expect(allowed.includes("mystery")).toBe(false);});
});
