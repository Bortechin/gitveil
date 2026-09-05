"use client";

import React, { useMemo, useState } from "react";
import { Finding, RuleCategory, ScanReport, Severity } from "@gitveil/shared";
import { Search, Filter, ShieldCheck } from "lucide-react";
import { Language, translations } from "../lib/i18n";
import { Navbar } from "../components/Navbar";
import { ReportDropzone } from "../components/ReportDropzone";
import { RiskMeter } from "../components/RiskMeter";
import { MetricCard } from "../components/MetricCard";
import { FindingCard } from "../components/FindingCard";
import { ExportToolbar } from "../components/ExportToolbar";

export default function Home() {
  const [lang, setLang] = useState<Language>("en");
  const [isDark, setIsDark] = useState(true);
  const [report, setReport] = useState<ScanReport | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<Severity | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<RuleCategory | "all">("all");

  const t = translations[lang];

  const handleToggleTheme = () => {
    setIsDark(!isDark);
    if (!isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const filteredFindings = useMemo(() => {
    if (!report) return [];

    return report.findings.filter((finding: Finding) => {
      // Severity filter
      if (severityFilter !== "all" && finding.severity !== severityFilter) {
        return false;
      }

      // Category filter
      if (categoryFilter !== "all" && finding.category !== categoryFilter) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesFile = finding.file.toLowerCase().includes(query);
        const matchesRule = finding.ruleId.toLowerCase().includes(query);
        const matchesMessage = finding.message.toLowerCase().includes(query);
        return matchesFile || matchesRule || matchesMessage;
      }

      return true;
    });
  }, [report, severityFilter, categoryFilter, searchQuery]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar
        lang={lang}
        onLanguageChange={setLang}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
      />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {!report ? (
          <ReportDropzone lang={lang} onReportLoaded={setReport} />
        ) : (
          <div className="space-y-6">
            <ExportToolbar
              report={report}
              filteredFindings={filteredFindings}
              lang={lang}
              onReset={() => {
                setReport(null);
                setSearchQuery("");
                setSeverityFilter("all");
                setCategoryFilter("all");
              }}
            />

            {/* Overview Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="lg:col-span-1">
                <RiskMeter
                  score={report.summary.riskScore}
                  level={report.summary.riskLevel}
                  lang={lang}
                />
              </div>

              <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <MetricCard
                  label={t.metrics.critical}
                  value={report.summary.countsBySeverity.critical}
                  badgeColor="red"
                />
                <MetricCard
                  label={t.metrics.high}
                  value={report.summary.countsBySeverity.high}
                  badgeColor="orange"
                />
                <MetricCard
                  label={t.metrics.medium}
                  value={report.summary.countsBySeverity.medium}
                  badgeColor="yellow"
                />
                <MetricCard
                  label={t.metrics.low}
                  value={report.summary.countsBySeverity.low}
                  badgeColor="sky"
                />
                <MetricCard
                  label={t.metrics.filesScanned}
                  value={report.summary.filesScanned}
                />
                <MetricCard
                  label={t.metrics.filesIgnored}
                  value={report.summary.filesIgnored}
                />
                <MetricCard
                  label={t.metrics.duration}
                  value={`${report.summary.scanDurationMs}ms`}
                />
                <MetricCard
                  label={t.metrics.totalFindings}
                  value={report.summary.findings}
                  badgeColor={report.summary.findings === 0 ? "emerald" : "red"}
                />
              </div>
            </div>

            {/* Filter Toolbar */}
            <div className="rounded-xl border border-border bg-card p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="relative w-full md:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder={t.filter.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-border bg-muted/50 pl-9 pr-4 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Filter className="h-3.5 w-3.5" />
                  <span>Severity:</span>
                  <select
                    value={severityFilter}
                    onChange={(e) => setSeverityFilter(e.target.value as Severity | "all")}
                    className="rounded-md border border-border bg-muted/60 px-2.5 py-1.5 text-xs font-medium text-foreground focus:outline-none focus:border-cyan-500"
                  >
                    <option value="all">{t.filter.allSeverities}</option>
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span>Category:</span>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value as RuleCategory | "all")}
                    className="rounded-md border border-border bg-muted/60 px-2.5 py-1.5 text-xs font-medium text-foreground focus:outline-none focus:border-cyan-500"
                  >
                    <option value="all">{t.filter.allCategories}</option>
                    <option value="secret">Secret Key</option>
                    <option value="token">API Token</option>
                    <option value="private-key">Private Key</option>
                    <option value="credential">Cloud Credential</option>
                    <option value="env">Environment File</option>
                    <option value="password">Password</option>
                    <option value="personal-data">Personal Data</option>
                    <option value="path">Local Path</option>
                  </select>
                </div>

                <span className="text-xs text-muted-foreground ml-auto md:ml-2">
                  {t.filter.showing} <strong className="text-foreground">{filteredFindings.length}</strong> {t.filter.of} {report.findings.length} {t.filter.findings}
                </span>
              </div>
            </div>

            {/* Findings List */}
            {filteredFindings.length === 0 ? (
              <div className="rounded-xl border border-border bg-card p-12 text-center text-muted-foreground">
                <ShieldCheck className="mx-auto h-12 w-12 text-emerald-400 mb-3" />
                <p className="text-sm font-medium text-foreground">
                  {report.findings.length === 0
                    ? "Clean Repository — No security findings detected."
                    : t.filter.noMatches}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredFindings.map((finding) => (
                  <FindingCard key={finding.id} finding={finding} lang={lang} />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        <p>
          Gitveil — {t.subTagline} &bull; Open Source under MIT License.
        </p>
      </footer>
    </div>
  );
}
