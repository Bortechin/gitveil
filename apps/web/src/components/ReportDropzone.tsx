"use client";

import React, { useRef, useState } from "react";
import { UploadCloud, FileCode2, Sparkles, AlertCircle } from "lucide-react";
import type { ScanReport } from "@gitveil/shared";
import { Language, translations } from "../lib/i18n";
import { SAMPLE_REPORT } from "../lib/sample-report";

interface ReportDropzoneProps {
  lang: Language;
  onReportLoaded: (report: ScanReport) => void;
}

export const ReportDropzone: React.FC<ReportDropzoneProps> = ({
  lang,
  onReportLoaded
}) => {
  const t = translations[lang];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const validateAndParseReport = (jsonText: string): void => {
    try {
      const parsed = JSON.parse(jsonText);
      if (
        !parsed ||
        typeof parsed !== "object" ||
        !parsed.summary ||
        !Array.isArray(parsed.findings)
      ) {
        setErrorMessage(t.invalidReport);
        return;
      }

      setErrorMessage(null);
      onReportLoaded(parsed as ScanReport);
    } catch {
      setErrorMessage(t.invalidReport);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      validateAndParseReport(content);
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      validateAndParseReport(content);
    };
    reader.readAsText(file);
  };

  return (
    <div className="w-full max-w-2xl mx-auto py-12">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center transition-all ${
          isDragging
            ? "border-cyan-500 bg-cyan-500/5"
            : "border-border bg-card hover:border-muted-foreground/40"
        }`}
      >
        <div className="rounded-full bg-muted p-4 text-muted-foreground mb-4">
          <UploadCloud className="h-8 w-8 text-cyan-400" />
        </div>

        <h3 className="text-lg font-semibold text-foreground mb-1">
          {t.uploadTitle}
        </h3>
        <p className="text-sm text-muted-foreground max-w-sm mb-6">
          {t.uploadSubtitle}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json,application/json"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90 transition-opacity"
          >
            <FileCode2 className="h-4 w-4" />
            {t.uploadButton}
          </button>

          <button
            onClick={() => onReportLoaded(SAMPLE_REPORT)}
            className="flex items-center gap-2 rounded-lg border border-border bg-muted/60 px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
          >
            <Sparkles className="h-4 w-4 text-cyan-400" />
            {t.loadSample}
          </button>
        </div>

        {errorMessage && (
          <div className="mt-6 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      <div className="mt-6 text-center text-xs text-muted-foreground">
        🔒 {t.privacyBadge}
      </div>
    </div>
  );
};
