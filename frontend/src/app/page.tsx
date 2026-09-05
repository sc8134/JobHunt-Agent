"use client";

import { useState, useMemo } from "react";
import { SearchForm } from "@/components/SearchForm";
import { JobCard } from "@/components/JobCard";
import { RunLog } from "@/components/RunLog";
import { Report } from "@/components/Report";
import { ResumePanel } from "@/components/ResumePanel";
import { searchJobsText, searchJobsWithPDF } from "@/lib/api";
import type { JobSearchResponse, JobFitScore } from "@/types";

// ── Types ─────────────────────────────────────────────────────────────────────

type SortKey  = "rank" | "score" | "salary";
type FitFilter = "all" | JobFitScore;

// ── Helpers ───────────────────────────────────────────────────────────────────

const FIT_ORDER: Record<JobFitScore, number> = {
  excellent: 0, good: 1, fair: 2, poor: 3,
};

function parseSalaryMin(s?: string): number {
  if (!s) return -1;
  const m = s.replace(/,/g, "").match(/\$(\d+)/);
  return m ? parseInt(m[1], 10) : -1;
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);
  const [result,  setResult]  = useState<JobSearchResponse | null>(null);

  // Filter / sort state
  const [sort,      setSort]      = useState<SortKey>("rank");
  const [fitFilter, setFitFilter] = useState<FitFilter>("all");

  async function run(data: {
    type: "text" | "pdf";
    resumeText?: string;
    file?: File;
    goal: string;
    maxJobs: number;
  }) {
    setLoading(true);
    setError(null);
    setResult(null);
    setSort("rank");
    setFitFilter("all");
    try {
      const res =
        data.type === "pdf" && data.file
          ? await searchJobsWithPDF(data.file, data.goal, data.maxJobs)
          : await searchJobsText(data.resumeText!, data.goal, data.maxJobs);
      setResult(res);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Request failed.");
    } finally {
      setLoading(false);
    }
  }

  // Derived: filtered + sorted job list
  const displayedJobs = useMemo(() => {
    if (!result) return [];
    let jobs = [...result.ranked_jobs];

    if (fitFilter !== "all") {
      jobs = jobs.filter((j) => j.fit_score === fitFilter);
    }

    switch (sort) {
      case "score":
        jobs.sort((a, b) => (b.match_percentage ?? 0) - (a.match_percentage ?? 0));
        break;
      case "salary":
        jobs.sort((a, b) => parseSalaryMin(b.salary) - parseSalaryMin(a.salary));
        break;
      default:
        // "rank" — original server order (already score-sorted, preserve it)
        break;
    }

    return jobs;
  }, [result, sort, fitFilter]);

  // Fit counts for the filter pills
  const fitCounts = useMemo(() => {
    if (!result) return {} as Record<string, number>;
    return result.ranked_jobs.reduce<Record<string, number>>((acc, j) => {
      const k = j.fit_score ?? "fair";
      acc[k] = (acc[k] ?? 0) + 1;
      return acc;
    }, {});
  }, [result]);

  const avgScore = useMemo(() => {
    if (!result?.ranked_jobs.length) return 0;
    return Math.round(
      result.ranked_jobs.reduce((s, j) => s + (j.match_percentage ?? 0), 0) /
        result.ranked_jobs.length,
    );
  }, [result]);

  return (
    <div className="min-h-screen flex flex-col">

      {/* ── Nav ─────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-white shadow-[0_1px_0_0_rgba(0,0,0,0.08),0_4px_16px_rgba(0,0,0,0.06)]">
        <div className="max-w-6xl mx-auto px-6 h-[60px] flex items-center justify-between">

          {/* Logo */}
          <div className="flex items-center gap-3">
            <img src="/logo.svg" alt="" className="w-8 h-8" />
            <div className="flex items-baseline gap-0.5">
              <span className="font-bold text-[16px] text-stone-900 tracking-tight">JobHunt</span>
              <span className="font-bold text-[16px] tracking-tight" style={{ color: "#f24a28" }}>Agent</span>
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-4">
            {result && (
              <button
                onClick={() => { setResult(null); setError(null); }}
                className="text-[13px] font-medium text-stone-500 transition-colors hover:text-stone-900"
              >
                ← New search
              </button>
            )}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-50 border border-sky-200">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
              <span className="text-[11px] font-mono text-sky-700 font-semibold tracking-wide">LIVE</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full">

        {/* ── Hero + form ──────────────────────────────────────────────── */}
        {!result && !loading && (
          <div className="max-w-6xl mx-auto px-6 pt-14 pb-10">

            {/* Headline */}
            <div className="max-w-xl mb-10">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono font-semibold text-sky-700 bg-white/90 border border-sky-200 px-3 py-1 rounded-full mb-6 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                LangGraph · spaCy · Adzuna · sentence-transformers
              </div>
              <h1 className="text-[46px] font-bold leading-[1.1] tracking-tight mb-4">
                <span className="text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)] [text-shadow:0_2px_16px_rgba(0,0,0,0.4)]">
                  Your resume.
                </span>
                <br />
                <span
                  className="drop-shadow-[0_2px_8px_rgba(0,0,0,0.3)] [text-shadow:0_2px_12px_rgba(0,0,0,0.25)]"
                  style={{ color: "#f24a28" }}
                >
                  The right jobs.
                </span>
              </h1>
              <p className="text-[15px] leading-relaxed max-w-sm font-medium text-stone-800 bg-white/80 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/60 shadow-sm">
                The agent reads your resume, searches real listings, ranks every
                match by semantic fit, then writes your cover letters.
              </p>
            </div>

            {/* Form card */}
            <div className="max-w-2xl bg-white rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.25),0_4px_16px_rgba(0,0,0,0.12)] border border-stone-150 p-8 ring-1 ring-black/[0.04]">
              <SearchForm onSubmit={run} loading={loading} />
            </div>
          </div>
        )}

        {/* ── Loading ──────────────────────────────────────────────────── */}
        {loading && (
          <div className="max-w-6xl mx-auto px-6 pt-20 flex flex-col items-center gap-8">
            {/* Spinner */}
            <div className="relative w-14 h-14">
              <span className="absolute inset-0 rounded-full border-[3px] border-stone-200" />
              <span
                className="absolute inset-0 rounded-full border-[3px] border-t-sky-500 animate-spin"
                style={{ borderRightColor: "#f24a28", borderBottomColor: "transparent", borderLeftColor: "transparent" }}
              />
            </div>

            {/* Progress */}
            <div className="w-full max-w-lg bg-white rounded-2xl border border-stone-200 shadow-[0_4px_24px_rgba(0,0,0,0.08)] px-7 py-5">
              <p className="text-[12px] font-mono text-stone-400 uppercase tracking-widest mb-4">
                Agent progress
              </p>
              <RunLog messages={[]} loading />
            </div>
          </div>
        )}

        {/* ── Error ────────────────────────────────────────────────────── */}
        {error && !loading && (
          <div className="max-w-6xl mx-auto px-6 pt-8">
            <div
              className="max-w-lg rounded-xl px-5 py-4 flex items-start gap-3"
              style={{ background: "#fff1ee", border: "1px solid #fca5a5" }}
            >
              <svg className="w-4 h-4 mt-0.5 shrink-0 text-red-500" fill="none" viewBox="0 0 16 16">
                <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
                <path d="M8 5v3M8 10v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <div>
                <p className="text-[13px] font-semibold text-red-700 mb-0.5">Search failed</p>
                <p className="text-[13px] text-red-600">{error}</p>
              </div>
            </div>
            <button
              onClick={() => setError(null)}
              className="mt-4 text-[13px] font-medium text-stone-500 hover:text-stone-900 transition-colors"
            >
              ← Try again
            </button>
          </div>
        )}

        {/* ── Results ──────────────────────────────────────────────────── */}
        {result && !loading && (
          <div className="bg-white border-t border-stone-200 shadow-[0_-4px_24px_rgba(0,0,0,0.06)]">
            <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">

              {/* ── Summary bar ──────────────────────────────────────── */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-stone-200">
                {/* Counts */}
                <div className="flex items-baseline gap-3">
                  <span className="text-[32px] font-bold text-stone-900 tracking-tight tabular-nums">
                    {result.ranked_jobs.length}
                  </span>
                  <span className="text-[16px] text-stone-400 font-medium">
                    matches · avg&nbsp;
                    <span className="font-bold text-stone-600">{avgScore}%</span>
                    &nbsp;fit
                  </span>
                </div>

                {/* Agent log */}
                {result.messages.length > 0 && (
                  <RunLog messages={result.messages} loading={false} />
                )}
              </div>

              {/* ── Resume panel ─────────────────────────────────────── */}
              {result.resume_analysis && (
                <ResumePanel analysis={result.resume_analysis} />
              )}

              {/* ── Filter / sort bar ────────────────────────────────── */}
              <div className="flex flex-wrap items-center justify-between gap-3">

                {/* Fit filter pills */}
                <div className="flex flex-wrap gap-2">
                  {(["all", "excellent", "good", "fair", "poor"] as const).map((f) => {
                    const count = f === "all" ? result.ranked_jobs.length : (fitCounts[f] ?? 0);
                    if (f !== "all" && count === 0) return null;
                    const active = fitFilter === f;
                    return (
                      <button
                        key={f}
                        onClick={() => setFitFilter(f)}
                        className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold transition-all border"
                        style={active ? {
                          background: "#f24a28", color: "#fff", borderColor: "#f24a28",
                          boxShadow: "0 2px 8px rgba(242,74,40,0.25)",
                        } : {
                          background: "#f8fafc", color: "#64748b", borderColor: "#e2e8f0",
                        }}
                      >
                        {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
                        <span
                          className="text-[10px] font-mono px-1 rounded"
                          style={active
                            ? { background: "rgba(255,255,255,0.25)", color: "#fff" }
                            : { background: "#e2e8f0", color: "#64748b" }}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Sort */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-stone-400 uppercase tracking-widest">Sort</span>
                  {(["rank", "score", "salary"] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setSort(s)}
                      className="px-2.5 py-1 rounded-lg text-[12px] font-semibold transition-all"
                      style={sort === s ? {
                        background: "#0ea5e9", color: "#fff",
                        boxShadow: "0 2px 8px rgba(14,165,233,0.25)",
                      } : {
                        background: "#f1f5f9", color: "#64748b",
                      }}
                    >
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* ── Job grid ─────────────────────────────────────────── */}
              {displayedJobs.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {displayedJobs.map((job, i) => (
                    <JobCard
                      key={`${job.title}-${job.company}-${i}`}
                      job={job}
                      rank={result.ranked_jobs.indexOf(job) + 1}
                      coverLetter={result.cover_letters[result.ranked_jobs.indexOf(job)]}
                      delay={i}
                    />
                  ))}
                </div>
              ) : (
                <div className="py-20 text-center space-y-2">
                  <p className="text-stone-400 text-[14px] font-medium">
                    No jobs match the current filter.
                  </p>
                  <button
                    onClick={() => setFitFilter("all")}
                    className="text-[13px] font-semibold transition-colors"
                    style={{ color: "#0ea5e9" }}
                  >
                    Clear filter
                  </button>
                </div>
              )}

              {/* ── Report ───────────────────────────────────────────── */}
              {result.final_report && <Report text={result.final_report} />}

            </div>
          </div>
        )}
      </main>

      {/* ── Footer ───────────────────────────────────────────────────────── */}
      <footer className="bg-white border-t border-stone-200 py-4">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <span className="text-[12px] font-mono text-stone-400">jobhunt.agent</span>
          <span className="text-[12px] text-stone-400">LangGraph · spaCy · Adzuna</span>
        </div>
      </footer>
    </div>
  );
}
