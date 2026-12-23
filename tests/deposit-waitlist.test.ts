import { describe, expect, it } from "vitest";
import {
  SECURITY_DEPOSIT_SLUG,
  buildSecurityDepositNote,
  isStuckStep,
  isUsStateCode,
  normalizeAmount,
  securityDepositStuckSteps,
  usStates
} from "@/lib/deposit-waitlist";

describe("deposit waitlist fields", () => {
  it("knows 50 states + DC and the four stuck-step options", () => {
    expect(usStates).toHaveLength(51);
    expect(isUsStateCode("TX")).toBe(true);
    expect(isUsStateCode("DC")).toBe(true);
    expect(isUsStateCode("XX")).toBe(false);
    expect(securityDepositStuckSteps).toHaveLength(4);
    expect(isStuckStep("write_back")).toBe(true);
    expect(isStuckStep("nope")).toBe(false);
  });

  it("normalizes amounts and rejects non-numbers", () => {
    expect(normalizeAmount("1850")).toBe("1850");
    expect(normalizeAmount("$1,850.50")).toBe("1850.5");
    expect(normalizeAmount("0")).toBe("0");
    expect(normalizeAmount("-5")).toBeNull();
    expect(normalizeAmount("abc")).toBeNull();
    expect(normalizeAmount("")).toBeNull();
  });

  it("writes the three raw answers into the note column", () => {
    expect(SECURITY_DEPOSIT_SLUG).toBe("security-deposit-demand-letter");
    expect(buildSecurityDepositNote({ state: "TX", amount: "1800", stuckStep: "deadline" })).toBe(
      "state=TX | amount=1800 | stuck_step=deadline"
    );
  });
});
