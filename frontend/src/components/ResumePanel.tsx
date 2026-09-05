"use client";

import { useState } from "react";
import type { ResumeAnalysis } from "@/types";

interface Props {
  analysis: ResumeAnalysis;
}

// Colour buckets for skill tags — cycles through a small palette
const TAG_PALETTES = [
  { bg: "#f0f9ff", text: "#0369a1", border: "#bae6fd" },
  { bg: "#f0fdf4", text: "#166534", border: "#bbf7d0" },
  { bg: "#fdf4ff", text: "#7e22ce", border: "#e9d5ff" },
  { bg: "#fff7ed", text: "#9a3412", border: "#fed7aa" },
  { bg: "#fefce8", text: "#854d0e", border: "#fef08a" },
];

function palette(i: number) {
  return TAG_PALETTES[i % TAG_PALETTES.length];
}

// ── Small icon components ─────────────────────────────────────────────────────

function ExpIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16">
      <rect x="2" y="5" width="12" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M5 5V4a3 3 0 016 0v1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M8 9v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function TargetIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="8" cy="8" r="1" fill="currentColor" />
    </svg>
  );
}

function SkillsIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16">
      <path d="M2 8h3l2-5 2 10 2-5h3" stroke="currentColor" strokeWidth="1.4"
            strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SummaryIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16">
      <path d="M2 4h12M2 7h8M2 10h10M2 13h6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function CompanyIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16">
      <rect x="2" y="6" width="12" height="8" rx="1" stroke="currentColor" strokeWidth="1.4" />
      <path d="M5 6V4a3 3 0 016 0v2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M6 10h4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export function ResumePanel({ analysis }: Props) {
  const [showAll, setShowAll] = useState(false);

  const visibleSkills = showAll ? analysis.skills : analysis.skills.slice(0, 16);
  const hasMore = analysis.skills.length > 16;

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{
        background: "#fff",
        border: "1px solid #e2e8f0",
        boxShadow: "0 2px 8px rgba(0,0,0,0.06), 0 8px 32px rgba(0,0,0,0.04)",
      }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-2.5 px-5 py-3.5 border-b"
        style={{ borderColor: "#e2e8f0", background: "linear-gradient(to right, #f0f9ff, #fff)" }}
      >
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: "#e0f2fe", border: "1px solid #bae6fd", color: "#0369a1" }}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 16 16">
            <path d="M4 2h8a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V3a1 1 0 011-1z"
                  stroke="currentColor" strokeWidth="1.4" />
            <path d="M6 5h4M6 8h4M6 11h2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        </div>
        <span className="text-[13px] font-semibold text-stone-700">Resume Analysis</span>
        {analysis.experience_years != null && (
          <span
            className="ml-auto text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full"
            style={{ background: "#f0fdf4", color: "#166534", border: "1px solid #bbf7d0" }}
          >
            {Math.floor(analysis.experience_years)}+ yrs
          </span>
        )}
      </div>

      <div className="p-5 grid gap-5 sm:grid-cols-2">

        {/* Skills */}
        {analysis.skills.length > 0 && (
          <div className="sm:col-span-2">
            <div className="flex items-center gap-2 mb-2.5 text-stone-500">
              <SkillsIcon />
              <span className="text-[11px] font-semibold uppercase tracking-widest">
                Skills · {analysis.skills.length} detected
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {visibleSkills.map((sk, i) => {
                const p = palette(i);
                return (
                  <span
                    key={sk}
                    className="px-2 py-0.5 rounded-md text-[11px] font-medium"
                    style={{ background: p.bg, color: p.text, border: `1px solid ${p.border}` }}
                  >
                    {sk}
                  </span>
                );
              })}
              {hasMore && (
                <button
                  onClick={() => setShowAll(!showAll)}
                  className="px-2 py-0.5 rounded-md text-[11px] font-medium transition-colors"
                  style={{ background: "#f1f5f9", color: "#64748b", border: "1px solid #e2e8f0" }}
                >
                  {showAll ? "Show less" : `+${analysis.skills.length - 16} more`}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Target roles */}
        {analysis.target_roles.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2.5 text-stone-500">
              <TargetIcon />
              <span className="text-[11px] font-semibold uppercase tracking-widest">Best-fit Roles</span>
            </div>
            <ul className="space-y-1.5">
              {analysis.target_roles.map((role) => (
                <li key={role} className="flex items-center gap-2 text-[13px] text-stone-700">
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ background: "#f24a28" }}
                  />
                  {role}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Experience + companies */}
        <div className="space-y-3">
          {analysis.experience_years != null && (
            <div>
              <div className="flex items-center gap-2 mb-1.5 text-stone-500">
                <ExpIcon />
                <span className="text-[11px] font-semibold uppercase tracking-widest">Experience</span>
              </div>
              <p className="text-[13px] text-stone-700 pl-6">
                {Math.floor(analysis.experience_years)}+ years
              </p>
            </div>
          )}

          {analysis.companies && analysis.companies.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-1.5 text-stone-500">
                <CompanyIcon />
                <span className="text-[11px] font-semibold uppercase tracking-widest">
                  Detected Companies
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 pl-6">
                {analysis.companies.slice(0, 6).map((co) => (
                  <span
                    key={co}
                    className="px-2 py-0.5 rounded text-[11px] font-medium"
                    style={{ background: "#f8fafc", color: "#475569", border: "1px solid #e2e8f0" }}
                  >
                    {co}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Summary */}
        {analysis.summary && (
          <div className="sm:col-span-2">
            <div className="flex items-center gap-2 mb-2 text-stone-500">
              <SummaryIcon />
              <span className="text-[11px] font-semibold uppercase tracking-widest">Summary</span>
            </div>
            <p className="text-[13px] text-stone-600 leading-relaxed pl-6 line-clamp-3">
              {analysis.summary}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
