import { Finding, RiskLevel, Severity } from "./types.js";

export function calculateRiskScore(
  findings: readonly Finding[],
  staged: boolean = false
): { riskScore: number; riskLevel: RiskLevel } {
  if (findings.length === 0) {
    return { riskScore: 0, riskLevel: "clean" };
  }

  let criticalCount = 0;
  let highCount = 0;
  let mediumCount = 0;
  let lowCount = 0;

  for (const f of findings) {
    if (f.severity === "critical") criticalCount++;
    else if (f.severity === "high") highCount++;
    else if (f.severity === "medium") mediumCount++;
    else if (f.severity === "low") lowCount++;
  }

  let rawScore = 0;

  if (criticalCount > 0) {
    rawScore = 75 + Math.min(25, (criticalCount - 1) * 8 + highCount * 3 + mediumCount);
  } else if (highCount > 0) {
    rawScore = 50 + Math.min(24, (highCount - 1) * 6 + mediumCount * 2 + lowCount);
  } else if (mediumCount > 0) {
    rawScore = 30 + Math.min(19, (mediumCount - 1) * 4 + lowCount);
  } else if (lowCount > 0) {
    rawScore = 10 + Math.min(19, (lowCount - 1) * 2);
  }

  if (staged && rawScore > 0 && rawScore < 100) {
    rawScore = Math.min(100, Math.round(rawScore * 1.1));
  }

  const riskScore = Math.min(100, Math.max(0, Math.round(rawScore)));

  let riskLevel: RiskLevel = "clean";
  if (riskScore >= 75) {
    riskLevel = "critical";
  } else if (riskScore >= 50) {
    riskLevel = "high";
  } else if (riskScore >= 30) {
    riskLevel = "moderate";
  } else if (riskScore >= 10) {
    riskLevel = "low";
  } else {
    riskLevel = "clean";
  }

  return { riskScore, riskLevel };
}

export function isSeverityAtOrAbove(
  severity: Severity,
  threshold: Severity | "never"
): boolean {
  if (threshold === "never") return false;

  const order: Record<Severity, number> = {
    critical: 4,
    high: 3,
    medium: 2,
    low: 1,
    info: 0
  };

  return order[severity] >= order[threshold];
}
