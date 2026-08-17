"use client";

import { useState } from "react";
import { SearchForm } from "@/components/SearchForm";
import { JobCard } from "@/components/JobCard";
import { RunLog } from "@/components/RunLog";
import { Report } from "@/components/Report";
import { searchJobsText, searchJobsWithPDF } from "@/lib/api";
import type { JobSearchResponse } from "@/types";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);
  const [result, setResult]   = useState<JobSearchResponse | null>(null);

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

  return (
    <div className="min-h-screen flex flex-col">

      {/* nav */}
      <header className="sticky top-0 z-40 bg-white shadow-[0_1px_0_0_rgba(0,0,0,0.08),0_4px_16px_rgba(0,0,0,0.06)]">
        <div className="max-w-6xl mx-auto px-6 h-[60px] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo.svg" alt="" className="w-8 h-8" />
            <div className="flex items-baseline gap-0.5">
              <span className="font-bold text-[16px] text-stone-900 tracking-tight">JobHunt</span>
              <span className="font-bold text-[16px] text-coral-500 tracking-tight">Agent</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {result && (
              <button
                onClick={() => { setResult(null); setError(null); }}
                className="text-[13px] text-stone-500 hover:text-coral-500 transition-colors font-medium"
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

        {/* hero + form */}
        {!result && !loading && (
          <div className="max-w-6xl mx-auto px-6 pt-14 pb-10">
            <div className="max-w-xl mb-10">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono font-semibold text-sky-700 bg-white/90 border border-sky-200 px-3 py-1 rounded-full mb-6 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                LangGraph · spaCy · Adzuna · sentence-transformers
              </div>
              <h1 className="text-[46px] font-bold leading-[1.1] tracking-tight mb-4">
                <span className="text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)] [text-shadow:0_2px_16px_rgba(0,0,0,0.4)]">Your resume.</span><br />
                <span className="text-coral-500 drop-shadow-[0_2px_8px_rgba(0,0,0,0.3)] [text-shadow:0_2px_12px_rgba(0,0,0,0.25)]">The right jobs.</span>
              </h1>
              <p className="text-[15px] leading-relaxed max-w-sm font-medium text-stone-800 bg-white/80 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/60 shadow-sm">
                The agent reads your resume, searches real listings, ranks every match by semantic fit, then writes your cover letters.
              </p>
            </div>

            {/* form card */}
            <div className="max-w-2xl bg-white rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.25),0_4px_16px_rgba(0,0,0,0.12)] border border-stone-150 p-8 ring-1 ring-black/[0.04]">
              <SearchForm onSubmit={run} loading={loading} />
            </div>
          </div>
        )}

        {/* loading */}
        {loading && (
          <div className="max-w-6xl mx-auto px-6 pt-14 flex flex-col items-center gap-8">
            <div className="relative w-14 h-14">
              <span className="absolute inset-0 rounded-full border-[3px] border-stone-200" />
              <span className="absolute inset-0 rounded-full border-[3px] border-t-sky-500 border-r-coral-400 animate-spin" />
            </div>
            <div className="bg-white rounded-2xl border border-stone-200 shadow-[0_4px_24px_rgba(0,0,0,0.12)] px-8 py-5">
              <RunLog messages={[]} loading />
            </div>
          </div>
        )}

        {/* error */}
        {error && (
          <div className="max-w-6xl mx-auto px-6 pt-6">
            <div className="max-w-lg bg-white rounded-xl border-l-4 border-coral-500 shadow-[0_2px_12px_rgba(0,0,0,0.10)] px-5 py-3.5 text-[13px] text-coral-700 font-medium">
              {error}
            </div>
          </div>
        )}

        {/* results */}
        {result && !loading && (
          <div className="bg-white border-t border-stone-200 shadow-[0_-4px_24px_rgba(0,0,0,0.06)]">
            <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">

              {/* summary bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-stone-200">
                <div className="flex items-baseline gap-2">
                  <span className="text-[32px] font-bold text-stone-900 tracking-tight tabular-nums">
                    {result.ranked_jobs.length}
                  </span>
                  <span className="text-[16px] text-stone-400 font-medium">matches ranked by fit</span>
                </div>
                <RunLog
                  messages={[
                    "Resume parsed",
                    `${result.ranked_jobs.length} jobs found`,
                    "Semantically ranked",
                    `${result.cover_letters.length} letters written`,
                  ]}
                  loading={false}
                />
              </div>

              {/* job grid */}
              {result.ranked_jobs.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {result.ranked_jobs.map((job, i) => (
                    <JobCard
                      key={i}
                      job={job}
                      rank={i + 1}
                      coverLetter={result.cover_letters[i]}
                      delay={i}
                    />
                  ))}
                </div>
              ) : (
                <div className="py-20 text-center text-stone-400 text-[14px]">
                  No matches. Try a broader goal or a more detailed resume.
                </div>
              )}

              {result.final_report && <Report text={result.final_report} />}
            </div>
          </div>
        )}
      </main>

      {/* footer */}
      <footer className="bg-white border-t border-stone-200 py-4">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <span className="text-[12px] font-mono text-stone-400">jobhunt.agent</span>
          <span className="text-[12px] text-stone-400">LangGraph · spaCy · Adzuna</span>
        </div>
      </footer>
    </div>
  );
}
