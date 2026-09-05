"use client";

import React, { useState } from "react";
import { HelpCircle, AlertTriangle, ShieldCheck, Info } from "lucide-react";
import { RiskLevel } from "@gitveil/shared";
import { Language, translations } from "../lib/i18n";

interface RiskMeterProps {
  score: number;
  level: RiskLevel;
  lang: Language;
}

export const RiskMeter: React.FC<RiskMeterProps> = ({ score, level, lang }) => {
  const t = translations[lang];
  const [showExplanation, setShowExplanation] = useState(false);

  const getLevelColor = () => {
    switch (level) {
      case "critical":
        return {
          text: "text-red-400",
          bg: "bg-red-500/10",
          border: "border-red-500/30",
          progress: "bg-red-500"
        };
      case "high":
        return {
          text: "text-orange-400",
          bg: "bg-orange-500/10",
          border: "border-orange-500/30",
          progress: "bg-orange-500"
        };
      case "moderate":
        return {
          text: "text-yellow-400",
          bg: "bg-yellow-500/10",
          border: "border-yellow-500/30",
          progress: "bg-yellow-500"
        };
      case "low":
        return {
          text: "text-sky-400",
          bg: "bg-sky-500/10",
          border: "border-sky-500/30",
          progress: "bg-sky-500"
        };
      case "clean":
      default:
        return {
          text: "text-emerald-400",
          bg: "bg-emerald-500/10",
          border: "border-emerald-500/30",
          progress: "bg-emerald-500"
        };
    }
  };

  const colors = getLevelColor();

  return (
    <div className="relative rounded-xl border border-border bg-card p-6 shadow-sm">
      <div className="flex items-start justify-between mb-4">
        <div>
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t.riskScore}
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-4xl font-extrabold tracking-tight text-foreground">
              {score}
            </span>
            <span className="text-sm font-medium text-muted-foreground">/ 100</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold ${colors.bg} ${colors.border} ${colors.text}`}
          >
            {level === "clean" ? (
              <ShieldCheck className="h-3.5 w-3.5" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5" />
            )}
            {t.riskLevels[level]}
          </span>

          <button
            onClick={() => setShowExplanation(!showExplanation)}
            className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
          >
            <HelpCircle className="h-3 w-3" />
            <span>{t.howRiskCalculated}</span>
          </button>
        </div>
      </div>

      {/* Progress Track */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full transition-all duration-500 ${colors.progress}`}
          style={{ width: `${Math.max(score, 4)}%` }}
        />
      </div>

      {/* Explanation Modal / Dropdown */}
      {showExplanation && (
        <div className="mt-4 rounded-lg border border-border bg-muted/70 p-3.5 text-xs text-muted-foreground">
          <div className="flex items-start gap-2">
            <Info className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
            <p className="leading-relaxed">{t.riskExplanation}</p>
          </div>
        </div>
      )}
    </div>
  );
};
