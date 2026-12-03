import React, { useState } from "react";
import { Accessibility, Globe, LogIn, UserCheck, X } from "lucide-react";
import {
  FontScale,
  PatientProfile,
  PortalLanguage,
  PortalSection,
} from "../types/health";
import { PORTAL_COPY } from "../utils/i18n";

interface NhaHeaderProps {
  language: PortalLanguage;
  onToggleLanguage: (lang: PortalLanguage) => void;
  fontScale: FontScale;
  onChangeFontScale: (scale: FontScale) => void;
  onSelectSection: (section: PortalSection) => void;
  patient: PatientProfile | null;
  onTriggerLoginView: () => void;
  onSwitchPatient?: () => void;
}

export const NhaHeader: React.FC<NhaHeaderProps> = ({
  language,
  onToggleLanguage,
  fontScale,
  onChangeFontScale,
  onSelectSection,
  patient,
  onTriggerLoginView,
  onSwitchPatient,
}) => {
  const [screenReaderModalOpen, setScreenReaderModalOpen] = useState(false);
  const copy = PORTAL_COPY[language];

  return (
    <header className="w-full z-40 no-print">
      {/* 1. Topmost Govt Utility Bar (#1E293B) */}
      <div className="bg-[#1E293B] text-slate-200 border-b border-slate-700/70">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs sm:px-6">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="font-semibold text-white">{copy.govtIndia}</span>
            <span className="hidden sm:inline text-slate-500" aria-hidden="true">|</span>
            <span className="hidden sm:inline text-slate-300">{copy.ministry}</span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <a
              href="#main-content"
              className="hidden md:inline text-slate-300 hover:text-white underline-offset-2 hover:underline whitespace-nowrap"
            >
              {copy.skipToMain}
            </a>

            <button
              type="button"
              onClick={() => setScreenReaderModalOpen(true)}
              className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition-colors whitespace-nowrap"
            >
              <Accessibility className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
              <span>{copy.screenReader}</span>
            </button>

            {/* Interactive Font Size Controls A- / A / A+ */}
            <div
              role="group"
              aria-label="Font size controls"
              className="inline-flex items-center rounded border border-slate-600 bg-slate-800/80"
            >
              {(
                [
                  { id: "sm", label: "A-", title: "Decrease text size" },
                  { id: "base", label: "A", title: "Default text size" },
                  { id: "lg", label: "A+", title: "Increase text size" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  title={item.title}
                  aria-pressed={fontScale === item.id}
                  onClick={() => onChangeFontScale(item.id)}
                  className={`px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                    fontScale === item.id
                      ? "bg-[#F97316] text-white"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Bilingual English / हिंदी Toggle */}
            <div
              role="group"
              aria-label="Language selection"
              className="inline-flex items-center rounded border border-slate-600 bg-slate-800/80"
            >
              <Globe className="ml-1.5 h-3 w-3 text-slate-400" aria-hidden="true" />
              <button
                type="button"
                aria-pressed={language === "en"}
                onClick={() => onToggleLanguage("en")}
                className={`px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                  language === "en"
                    ? "text-orange-400"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                English
              </button>
              <span className="text-slate-600" aria-hidden="true">/</span>
              <button
                type="button"
                aria-pressed={language === "hi"}
                onClick={() => onToggleLanguage("hi")}
                className={`px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                  language === "hi"
                    ? "text-orange-400"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                हिंदी
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Official White Header (Ashoka Emblem + NHA Title + Partner Badges + ABHA Login) */}
      <div className="bg-white border-b border-slate-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          {/* Left: Ashoka Pillar Emblem + NHA Wordmark */}
          <button
            type="button"
            onClick={() => onSelectSection("home")}
            className="flex items-center gap-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2C5F] rounded-md"
          >
            {/* Vector Ashoka Pillar State Emblem */}
            <svg
              viewBox="0 0 48 64"
              className="h-12 w-9 shrink-0 text-[#0B2C5F]"
              aria-hidden="true"
            >
              <g fill="currentColor">
                <circle cx="24" cy="11" r="5" />
                <circle cx="15" cy="14" r="4" />
                <circle cx="33" cy="14" r="4" />
                <path d="M13 21c0-3 4-5 11-5s11 2 11 5v9c0 3-3 5-6 5H19c-3 0-6-2-6-5v-9z" />
                <rect x="11" y="37" width="26" height="4.5" rx="1.5" />
                <circle cx="24" cy="46.5" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <circle cx="24" cy="46.5" r="1.4" fill="#F97316" />
                <path d="M12 53h24l-2 5H14l-2-5z" />
              </g>
            </svg>
            <div>
              <span className="block font-display text-lg font-bold tracking-tight text-[#0B2C5F] sm:text-xl">
                {copy.nhaTitle}
              </span>
              <span className="block text-xs font-medium text-slate-600">
                {copy.nhaSubtitle}
              </span>
            </div>
          </button>

          {/* Right: Ayushman Bharat + Digital India Partner Marks + ABHA Unified Login */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            {/* Partner Marks (Desktop/Tablet) */}
            <div className="hidden md:flex items-center gap-5 border-r border-slate-200 pr-5">
              {/* Ayushman Bharat Emblem */}
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-md border border-orange-200 bg-orange-50 text-[#F97316]">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d="M12 3L4 7v5c0 5 3.4 9.6 8 10.9 4.6-1.3 8-5.9 8-10.9V7l-8-4zm1 13h-2v-3H8v-2h3V8h2v3h3v2h-3v3z"
                    />
                  </svg>
                </span>
                <div className="leading-tight">
                  <span className="block text-xs font-bold text-[#0B2C5F]">
                    Ayushman Bharat
                  </span>
                  <span className="block text-[10px] font-medium text-slate-500">
                    PM-JAY · ABDM
                  </span>
                </div>
              </div>

              {/* Digital India Mark */}
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-md border border-teal-200 bg-teal-50 text-[#0D9488]">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d="M12 2a10 10 0 100 20 10 10 0 000-20zm-1 14.5v-3H7.5l5.5-7v3h3.5l-5.5 7z"
                    />
                  </svg>
                </span>
                <div className="leading-tight">
                  <span className="block text-xs font-bold text-slate-900">
                    Digital India
                  </span>
                  <span className="block text-[10px] font-medium text-slate-500">
                    Power To Empower
                  </span>
                </div>
              </div>
            </div>

            {patient ? (
              <div
                data-testid="header-abha-badge"
                className="flex items-center gap-2.5 rounded-lg border border-teal-200 bg-teal-50/70 px-3.5 py-2 text-xs text-slate-900 whitespace-nowrap"
              >
                <UserCheck className="h-4 w-4 text-[#0D9488] shrink-0" aria-hidden="true" />
                <div>
                  <span className="font-semibold text-[#0B2C5F]">{patient.name}</span>
                  <span className="mx-1.5 text-slate-400" aria-hidden="true">·</span>
                  <span className="font-mono font-medium text-slate-700 tabular-nums">
                    {patient.abhaId}
                  </span>
                </div>
                {onSwitchPatient && (
                  <button
                    type="button"
                    onClick={onSwitchPatient}
                    className="ml-1 border-l border-teal-200 pl-2.5 text-[11px] font-semibold text-[#0B2C5F] hover:text-[#0D9488] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2C5F] rounded"
                  >
                    {language === "hi" ? "बदलें" : "Switch"}
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={onTriggerLoginView}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0B2C5F] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#08224A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
              >
                <LogIn className="h-4 w-4 text-[#F97316]" aria-hidden="true" />
                <span>{copy.abhaUnifiedLogin}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Screen Reader Access Dialog */}
      {screenReaderModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Screen Reader Accessibility Information"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="font-display text-lg font-bold text-[#0B2C5F]">
                Screen Reader &amp; Accessibility Support (GIGW Compliant)
              </h2>
              <button
                type="button"
                onClick={() => setScreenReaderModalOpen(false)}
                aria-label="Close accessibility information"
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              This Unified NHA Portal complies with Guidelines for Indian Government Websites (GIGW) and WCAG 2.1 AA standards. Use <kbd className="rounded border bg-slate-100 px-1.5 py-0.5 font-mono text-xs">Tab</kbd> to navigate controls, <kbd className="rounded border bg-slate-100 px-1.5 py-0.5 font-mono text-xs">Enter</kbd> to activate buttons, or the utility bar <span className="font-semibold">A- / A / A+</span> controls to adjust typography scale.
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setScreenReaderModalOpen(false)}
                className="rounded-lg bg-[#0B2C5F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#08224A]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
