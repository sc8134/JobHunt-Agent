"use client";

import { useState } from "react";
import { clsx } from "clsx";
import type { JobResult } from "@/types";

interface Props {
  job: JobResult;
  rank: number;
  coverLetter?: { content: string; key_points: string[] };
  delay?: number;
}

const fitConfig = {
  excellent: {
    label: "Excellent",
    pillBg: "#ecfdf5", pillText: "#065f46", pillBorder: "#6ee7b7",
    barGradient: "linear-gradient(90deg,#34d399,#0ea5e9)",
  },
  good: {
    label: "Good",
    pillBg: "#eff6ff", pillText: "#1e40af", pillBorder: "#93c5fd",
    barGradient: "linear-gradient(90deg,#38bdf8,#0ea5e9)",
  },
  fair: {
    label: "Fair",
    pillBg: "#fffbeb", pillText: "#92400e", pillBorder: "#fcd34d",
    barGradient: "linear-gradient(90deg,#fbbf24,#f59e0b)",
  },
  poor: {
    label: "Weak",
    pillBg: "#f8fafc", pillText: "#64748b", pillBorder: "#cbd5e1",
    barGradient: "linear-gradient(90deg,#94a3b8,#cbd5e1)",
  },
};

const delayMap = ["", "stagger-1", "stagger-2", "stagger-3", "stagger-4"];

export function JobCard({ job, rank, coverLetter, delay = 0 }: Props) {
  const [showDesc,   setDesc]   = useState(false);
  const [showLetter, setLetter] = useState(false);
  const [copied,     setCopied] = useState(false);

  const pct = job.match_percentage ?? 0;
  const fit = job.fit_score ? fitConfig[job.fit_score] : fitConfig.fair;

  function copyLetter() {
    if (!coverLetter) return;
    navigator.clipboard.writeText(coverLetter.content).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  return (
    <div
      className={clsx(
        "fade-up rounded-2xl overflow-hidden flex flex-col",
        delayMap[Math.min(delay + 1, 4)],
      )}
      style={{
        background: "#fff",
        border: "1px solid #e2e8f0",
        boxShadow: "0 2px 8px rgba(0,0,0,0.06), 0 8px 32px rgba(0,0,0,0.04)",
      }}
    >
      {/* Score bar */}
      <div style={{ height: 3, background: "#f1f5f9" }}>
        <div
          className="bar-fill"
          style={{ height: "100%", width: `${pct}%`, background: fit.barGradient }}
        />
      </div>

      <div className="p-5 flex flex-col gap-3 flex-1">

        {/* Rank + title + company */}
        <div className="flex items-start gap-3">
          <span
            className="mt-0.5 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold font-mono shrink-0"
            style={{ background: "#f1f5f9", border: "1px solid #e2e8f0", color: "#64748b" }}
          >
            {rank}
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-sm text-gray-900 leading-snug line-clamp-2 mb-0.5">
              {job.title}
            </h3>
            <p className="text-xs text-gray-500 truncate">
              {job.company}
              <span className="mx-1.5 text-gray-300">·</span>
              {job.location}
            </p>
          </div>
        </div>

        {/* Score + fit badge */}
        <div className="flex items-center gap-2 pl-9">
          <span className="text-[24px] font-bold tabular-nums text-gray-900 leading-none">{pct}</span>
          <span className="text-sm text-gray-400 leading-none mt-1">%</span>
          <span
            className="ml-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
            style={{ background: fit.pillBg, color: fit.pillText, border: `1px solid ${fit.pillBorder}` }}
          >
            {fit.label}
          </span>
        </div>

        {/* Salary */}
        {job.salary && (
          <div className="pl-9 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
            <span className="text-xs font-mono font-semibold text-emerald-700">{job.salary}</span>
          </div>
        )}

        {/* Matched skills */}
        {job.matched_skills && job.matched_skills.length > 0 && (
          <div className="pl-9 flex flex-wrap gap-1">
            {job.matched_skills.slice(0, 5).map((sk) => (
              <span
                key={sk}
                className="px-1.5 py-0.5 rounded text-[10px] font-medium"
                style={{ background: "#f0f9ff", color: "#0369a1", border: "1px solid #bae6fd" }}
              >
                {sk}
              </span>
            ))}
          </div>
        )}

        {/* Missing skills */}
        {job.missing_skills && job.missing_skills.length > 0 && (
          <div className="pl-9 flex flex-wrap gap-1 items-center">
            <span className="text-[10px] text-gray-400 font-medium mr-0.5">gap:</span>
            {job.missing_skills.slice(0, 3).map((sk) => (
              <span
                key={sk}
                className="px-1.5 py-0.5 rounded text-[10px] font-medium"
                style={{ background: "#fff7ed", color: "#9a3412", border: "1px solid #fed7aa" }}
              >
                {sk}
              </span>
            ))}
          </div>
        )}

        {/* Fit reason */}
        {job.fit_reason && !job.matched_skills?.length && (
          <p className="pl-9 text-[11px] font-mono text-gray-400 leading-relaxed">
            {job.fit_reason}
          </p>
        )}

        {/* Description toggle */}
        {job.description && (
          <div className="pl-9">
            <button
              onClick={() => setDesc(!showDesc)}
              className="text-xs font-medium text-gray-400 hover:text-sky-500 transition-colors"
            >
              {showDesc ? "▲ Less" : "▼ Description"}
            </button>
            {showDesc && (
              <p className="mt-2 text-sm text-gray-600 leading-relaxed">{job.description}</p>
            )}
          </div>
        )}

        <div className="flex-1" />

        {/* Action row */}
        <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-4 py-1.5 rounded-lg text-xs font-bold text-white transition-all"
              style={{ background: "#f24a28", boxShadow: "0 2px 8px rgba(242,74,40,0.28)" }}
            >
              Apply →
            </a>
          )}
          {coverLetter && (
            <button
              onClick={() => setLetter(!showLetter)}
              className="text-xs font-medium text-gray-400 hover:text-sky-500 transition-colors px-2 py-1.5 rounded-lg hover:bg-sky-50"
            >
              {showLetter ? "Hide letter" : "Cover letter"}
            </button>
          )}
        </div>

        {/* Cover letter panel */}
        {showLetter && coverLetter && (
          <div
            className="rounded-xl overflow-hidden"
            style={{ background: "#f8fafc", border: "1px solid #e2e8f0" }}
          >
            {/* Letter header */}
            <div
              className="flex items-center justify-between px-4 py-2.5 border-b"
              style={{ borderColor: "#e2e8f0" }}
            >
              <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-widest">
                Cover Letter
              </span>
              <button
                onClick={copyLetter}
                className="flex items-center gap-1 text-[11px] font-medium text-stone-400 hover:text-sky-600 transition-colors px-2 py-1 rounded hover:bg-sky-50"
              >
                {copied ? (
                  <><span className="text-emerald-500">✓</span> Copied</>
                ) : (
                  <>
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 16 16">
                      <rect x="5" y="5" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
                      <path d="M3 11V3h8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Copy
                  </>
                )}
              </button>
            </div>

            {/* Letter body */}
            <pre className="px-4 py-3 text-xs text-gray-700 whitespace-pre-wrap font-sans leading-relaxed">
              {coverLetter.content}
            </pre>

            {/* Talking points */}
            {coverLetter.key_points.length > 0 && (
              <div className="px-4 pb-4 pt-2 space-y-2 border-t" style={{ borderColor: "#e2e8f0" }}>
                <p className="text-[10px] font-mono font-semibold text-gray-400 uppercase tracking-widest">
                  Talking points
                </p>
                {coverLetter.key_points.map((pt, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span
                      className="mt-[5px] w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ background: "#f24a28" }}
                    />
                    <p className="text-xs text-gray-600 leading-relaxed">{pt}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
