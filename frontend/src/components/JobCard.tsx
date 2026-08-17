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

const fitMap = {
  excellent: { label: "Excellent", pillBg: "#ecfdf5", pillText: "#065f46", pillBorder: "#6ee7b7", barColor: "#0ea5e9" },
  good:      { label: "Good",      pillBg: "#eff6ff", pillText: "#1e40af", pillBorder: "#93c5fd", barColor: "#38bdf8" },
  fair:      { label: "Fair",      pillBg: "#fffbeb", pillText: "#92400e", pillBorder: "#fcd34d", barColor: "#f59e0b" },
  poor:      { label: "Weak",      pillBg: "#f8fafc", pillText: "#64748b", pillBorder: "#cbd5e1", barColor: "#94a3b8" },
};

const delayMap = ["", "stagger-1", "stagger-2", "stagger-3", "stagger-4"];

export function JobCard({ job, rank, coverLetter, delay = 0 }: Props) {
  const [showDesc,   setDesc]   = useState(false);
  const [showLetter, setLetter] = useState(false);

  const pct = job.match_percentage ?? 0;
  const f   = job.fit_score ? fitMap[job.fit_score] : fitMap.fair;

  // score bar: sky blue for high, sky→coral for mid, coral for low
  const barGradient =
    pct >= 75 ? "linear-gradient(90deg,#38bdf8,#0ea5e9)" :
    pct >= 55 ? "linear-gradient(90deg,#0ea5e9,#f24a28)" :
                "linear-gradient(90deg,#f24a28,#fb923c)";

  return (
    <div
      className={clsx(
        "fade-up rounded-2xl overflow-hidden flex flex-col",
        delayMap[Math.min(delay + 1, 4)]
      )}
      style={{
        background: "#fff",
        border: "1px solid #e2e8f0",
        boxShadow: "0 2px 8px rgba(0,0,0,0.06), 0 8px 32px rgba(0,0,0,0.06)",
      }}
    >
      {/* score bar */}
      <div style={{ height: 4, background: "#f1f5f9" }}>
        <div
          className="bar-fill"
          style={{ height: "100%", width: `${pct}%`, background: barGradient }}
        />
      </div>

      <div className="p-5 flex flex-col gap-3 flex-1">

        {/* rank + title + company */}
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

        {/* score + fit */}
        <div className="flex items-center gap-2 pl-9">
          <span className="text-[24px] font-bold tabular-nums text-gray-900 leading-none">{pct}</span>
          <span className="text-sm text-gray-400 leading-none mt-1">%</span>
          <span
            className="ml-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
            style={{ background: f.pillBg, color: f.pillText, border: `1px solid ${f.pillBorder}` }}
          >
            {f.label}
          </span>
        </div>

        {/* salary */}
        {job.salary && (
          <div className="pl-9 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
            <span className="text-xs font-mono font-semibold text-emerald-700">{job.salary}</span>
          </div>
        )}

        {/* fit reason */}
        {job.fit_reason && (
          <p className="pl-9 text-[11px] font-mono text-gray-400 leading-relaxed">
            {job.fit_reason}
          </p>
        )}

        {/* description */}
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

        {/* actions */}
        <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-4 py-1.5 rounded-lg text-xs font-bold text-white transition-colors"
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

        {/* cover letter */}
        {showLetter && coverLetter && (
          <div className="rounded-xl p-4 space-y-3" style={{ background: "#f8fafc", border: "1px solid #e2e8f0" }}>
            <pre className="text-xs text-gray-700 whitespace-pre-wrap font-sans leading-relaxed">
              {coverLetter.content}
            </pre>
            {coverLetter.key_points.length > 0 && (
              <div className="pt-3 space-y-2" style={{ borderTop: "1px solid #e2e8f0" }}>
                <p className="text-[10px] font-mono font-semibold text-gray-400 uppercase tracking-widest">
                  Talking points
                </p>
                {coverLetter.key_points.map((pt, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full mt-[5px] shrink-0" style={{ background: "#f24a28" }} />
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
