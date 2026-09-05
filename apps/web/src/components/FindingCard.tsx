"use client";

import React, { useState } from "react";
import { Copy, Check, FileText, AlertTriangle, ShieldAlert } from "lucide-react";
import { Finding, Severity } from "@gitveil/shared";
import { Language, translations } from "../lib/i18n";

interface FindingCardProps {
  finding: Finding;
  lang: Language;
}

export const FindingCard: React.FC<FindingCardProps> = ({ finding, lang }) => {
  const t = translations[lang];
  const [copiedFingerprint, setCopiedFingerprint] = useState(false);

  const getSeverityStyle = (severity: Severity) => {
    switch (severity) {
      case "critical":
        return "text-red-400 bg-red-500/10 border-red-500/30";
      case "high":
        return "text-orange-400 bg-orange-500/10 border-orange-500/30";
      case "medium":
        return "text-yellow-400 bg-yellow-500/10 border-yellow-500/30";
      case "low":
        return "text-sky-400 bg-sky-500/10 border-sky-500/30";
      case "info":
      default:
        return "text-muted-foreground bg-muted border-border";
    }
  };

  const handleCopyFingerprint = () => {
    navigator.clipboard.writeText(finding.fingerprint);
    setCopiedFingerprint(true);
    setTimeout(() => setCopiedFingerprint(false), 2000);
  };

  const isHighRiskSecret =
    finding.severity === "critical" ||
    finding.severity === "high" ||
    finding.category === "secret" ||
    finding.category === "private-key";

  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm transition-all hover:border-muted-foreground/30">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider ${getSeverityStyle(
              finding.severity
            )}`}
          >
            {finding.severity}
          </span>
          <span className="rounded-md border border-border bg-muted/60 px-2 py-0.5 text-xs text-muted-foreground">
            {t.categories[finding.category] || finding.category}
          </span>
        </div>

        <button
          onClick={handleCopyFingerprint}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          title="Copy finding fingerprint for gitveil.config.json allowlist"
        >
          {copiedFingerprint ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-400">{t.finding.copied}</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span className="font-mono text-[11px]">{finding.fingerprint.slice(0, 10)}</span>
            </>
          )}
        </button>
      </div>

      <div className="flex items-center gap-2 text-sm font-semibold text-foreground mb-1">
        <FileText className="h-4 w-4 text-cyan-400 shrink-0" />
        <span className="font-mono">
          {finding.file}:{finding.line}:{finding.column}
        </span>
      </div>

      <p className="text-sm text-muted-foreground mb-3">{finding.message}</p>

      {/* Redacted Preview */}
      {finding.preview && (
        <div className="rounded-lg border border-border bg-muted/50 p-3 mb-4 font-mono text-xs text-foreground flex items-center justify-between overflow-x-auto">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground select-none">value:</span>
            <span className="text-amber-400 select-all font-semibold">{finding.preview}</span>
          </div>
        </div>
      )}

      {/* Remediation & Rotation Alert */}
      <div className="space-y-2 border-t border-border/60 pt-3 text-xs">
        <div>
          <span className="font-medium text-foreground">{t.finding.remediation}: </span>
          <span className="text-muted-foreground">{finding.remediation}</span>
        </div>

        {isHighRiskSecret && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-2.5 text-amber-400">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <p className="leading-normal">{t.finding.rotationNotice}</p>
          </div>
        )}
      </div>
    </div>
  );
};
