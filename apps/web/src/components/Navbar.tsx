"use client";

import React from "react";
import Image from "next/image";
import { Globe, Moon, Sun, ShieldCheck } from "lucide-react";
import { Language, translations } from "../lib/i18n";

interface NavbarProps {
  lang: Language;
  onLanguageChange: (l: Language) => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  onLanguageChange,
  isDark,
  onToggleTheme
}) => {
  const t = translations[lang];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <Image
              src="/logo-mark.svg"
              alt="Gitveil Logo"
              width={28}
              height={28}
              className="text-cyan-400"
            />
            <span className="text-xl font-bold tracking-tight text-foreground">
              {t.appName}
            </span>
          </div>
          <span className="hidden text-xs text-muted-foreground sm:inline-block">
            {t.tagline}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>{t.privacyBadge}</span>
          </div>

          <button
            onClick={() => onLanguageChange(lang === "en" ? "tr" : "en")}
            className="flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors"
            title="Switch Language"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{lang.toUpperCase()}</span>
          </button>

          <button
            onClick={onToggleTheme}
            className="rounded-md border border-border bg-card p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            title="Toggle theme"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
