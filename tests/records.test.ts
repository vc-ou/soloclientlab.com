import { describe, expect, it } from "vitest";
import { slugifyRecord, validateRecord } from "@/lib/record-validation";

const complete = {
  status: "published" as const,
  scene: "A ¥13.40 holder sold 87 units among 232 listings.",
  stuck: "I told the seller to cut the price by 26%.",
  change: "Change the noun in the title from ornament to phone holder.",
  result: "No post-change number yet; 8 listings within ¥1.17 sold 63 to 5,000,000 units.",
  wrong_call: "My 20-listing median was wrong; the 232-listing median was ¥13.40."
};

describe("validateRecord", () => {
  it("accepts a complete published record", () => {
    const result = validateRecord(complete);
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.noNumberWarning).toBe(false);
  });

  it("blocks publishing when wrong_call is empty", () => {
    const result = validateRecord({ ...complete, wrong_call: "   " });
    expect(result.ok).toBe(false);
    expect(result.errors).toContain("必须写可能误判之处");
    expect(result.missingFields).toContain("wrong_call");
  });

  it("blocks publishing when any other required field is empty", () => {
    const result = validateRecord({ ...complete, change: "" });
    expect(result.ok).toBe(false);
    expect(result.errors).toContain("Change 不能为空");
  });

  it("warns but allows publishing when result has no digits", () => {
    const result = validateRecord({ ...complete, result: "尚无数字" });
    expect(result.ok).toBe(true);
    expect(result.noNumberWarning).toBe(true);
  });

  it("does not block draft or hidden records", () => {
    const result = validateRecord({ ...complete, status: "draft", wrong_call: "", scene: "" });
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
  });
});

describe("slugifyRecord", () => {
  it("builds a date-prefixed slug", () => {
    expect(slugifyRecord("2026-11-05", "Listing Autopsy: ¥13.40")).toBe("2026-11-05-listing-autopsy-13-40");
  });
});
