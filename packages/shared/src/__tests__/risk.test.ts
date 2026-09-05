import { describe, expect, it } from "vitest";
import { calculateRiskScore, isSeverityAtOrAbove } from "../risk.js";
import { Finding } from "../types.js";

function makeMockFinding(severity: Finding["severity"]): Finding {
  return {
    id: "test",
    ruleId: "test-rule",
    ruleName: "Test Rule",
    category: "secret",
    severity,
    message: "Test message",
    file: "test.ts",
    line: 1,
    column: 1,
    preview: "•••",
    fingerprint: "abc",
    description: "desc",
    remediation: "rem"
  };
}

describe("Risk Calculation", () => {
  it("returns 0 and clean level when there are no findings", () => {
    const res = calculateRiskScore([]);
    expect(res.riskScore).toBe(0);
    expect(res.riskLevel).toBe("clean");
  });

  it("calculates critical risk level (>=75) for critical findings", () => {
    const res = calculateRiskScore([makeMockFinding("critical")]);
    expect(res.riskScore).toBeGreaterThanOrEqual(75);
    expect(res.riskLevel).toBe("critical");
  });

  it("calculates high risk level (50-74) for high findings", () => {
    const res = calculateRiskScore([makeMockFinding("high")]);
    expect(res.riskScore).toBeGreaterThanOrEqual(50);
    expect(res.riskScore).toBeLessThan(75);
    expect(res.riskLevel).toBe("high");
  });

  it("calculates moderate risk level (30-49) for medium findings", () => {
    const res = calculateRiskScore([makeMockFinding("medium")]);
    expect(res.riskScore).toBeGreaterThanOrEqual(30);
    expect(res.riskScore).toBeLessThan(50);
    expect(res.riskLevel).toBe("moderate");
  });

  it("calculates low risk level (10-29) for low findings", () => {
    const res = calculateRiskScore([makeMockFinding("low")]);
    expect(res.riskScore).toBeGreaterThanOrEqual(10);
    expect(res.riskScore).toBeLessThan(30);
    expect(res.riskLevel).toBe("low");
  });

  it("applies severity thresholds correctly", () => {
    expect(isSeverityAtOrAbove("critical", "high")).toBe(true);
    expect(isSeverityAtOrAbove("high", "high")).toBe(true);
    expect(isSeverityAtOrAbove("medium", "high")).toBe(false);
    expect(isSeverityAtOrAbove("low", "high")).toBe(false);
    expect(isSeverityAtOrAbove("critical", "never")).toBe(false);
  });
});
