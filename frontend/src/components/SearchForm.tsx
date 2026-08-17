"use client";

import { useState, useRef } from "react";
import { clsx } from "clsx";

interface Props {
  onSubmit: (data: {
    type: "text" | "pdf";
    resumeText?: string;
    file?: File;
    goal: string;
    maxJobs: number;
  }) => void;
  loading: boolean;
}

export function SearchForm({ onSubmit, loading }: Props) {
  const [mode, setMode]         = useState<"text" | "pdf">("text");
  const [resumeText, setResume] = useState("");
  const [goal, setGoal]         = useState("");
  const [maxJobs, setMax]       = useState(8);
  const [file, setFile]         = useState<File | null>(null);
  const [drag, setDrag]         = useState(false);
  const fileRef                 = useRef<HTMLInputElement>(null);

  function pickFile(f: File) {
    if (f.name.toLowerCase().endsWith(".pdf")) setFile(f);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit(
      mode === "pdf" && file
        ? { type: "pdf", file, goal, maxJobs }
        : { type: "text", resumeText, goal, maxJobs }
    );
  }

  const ready =
    goal.trim().length >= 10 &&
    (mode === "pdf" ? !!file : resumeText.trim().length >= 50);

  return (
    <form onSubmit={submit} className="space-y-5">

      {/* header + mode toggle */}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-gray-900">Start a search</h2>
        <div className="inline-flex rounded-lg p-0.5" style={{ background: "#f1f5f9" }}>
          {(["text", "pdf"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={clsx(
                "px-4 py-1.5 rounded-md text-xs font-semibold transition-all",
                mode === m
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              {m === "text" ? "Paste text" : "Upload PDF"}
            </button>
          ))}
        </div>
      </div>

      {/* resume input */}
      {mode === "text" ? (
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest">
            Resume
          </label>
          <textarea
            value={resumeText}
            onChange={(e) => setResume(e.target.value)}
            placeholder="Paste your full resume text here…"
            rows={8}
            className="w-full bg-white border-2 border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 resize-none outline-none transition-all"
            style={{ fontFamily: "inherit" }}
            onFocus={(e) => e.target.style.borderColor = "#38bdf8"}
            onBlur={(e) => e.target.style.borderColor = "#d1d5db"}
          />
          <p className="text-xs text-gray-400 font-mono tabular-nums">
            {resumeText.length} chars · min 50
          </p>
        </div>
      ) : (
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest">
            Resume PDF
          </label>
          <div
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) pickFile(f); }}
            onClick={() => fileRef.current?.click()}
            className="h-36 rounded-xl border-2 border-dashed flex items-center justify-center cursor-pointer transition-all"
            style={{ borderColor: drag ? "#38bdf8" : "#d1d5db", background: drag ? "#f0f9ff" : "#fff" }}
          >
            <input ref={fileRef} type="file" accept=".pdf" className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) pickFile(f); }} />
            {file ? (
              <div className="flex items-center gap-3 px-4">
                <div className="w-10 h-12 rounded-lg flex items-center justify-center text-xs font-bold font-mono"
                  style={{ background: "#fff1ee", border: "1px solid #fca5a5", color: "#ef4444" }}>
                  PDF
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">{file.name}</p>
                  <p className="text-xs font-mono text-gray-500">{(file.size / 1024).toFixed(0)} KB</p>
                </div>
                <button type="button" onClick={(e) => { e.stopPropagation(); setFile(null); }}
                  className="ml-3 w-7 h-7 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-gray-600 font-bold text-sm transition-colors">
                  ×
                </button>
              </div>
            ) : (
              <div className="text-center">
                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center mx-auto mb-2">
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                </div>
                <p className="text-sm text-gray-600 font-medium">
                  Drop here or <span style={{ color: "#0ea5e9" }}>browse</span>
                </p>
                <p className="text-xs text-gray-400 mt-0.5">PDF only</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* goal */}
      <div className="space-y-2">
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest">
          What are you looking for
        </label>
        <input
          type="text"
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          placeholder="e.g. remote full-stack engineer at an AI startup"
          className="w-full bg-white border-2 border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 outline-none transition-all"
          onFocus={(e) => e.target.style.borderColor = "#38bdf8"}
          onBlur={(e) => e.target.style.borderColor = "#d1d5db"}
        />
        {/* suggestion chips */}
        <div className="flex flex-wrap gap-2 pt-1">
          {[
            "Full Stack Developer",
            "Frontend Engineer",
            "Backend Engineer",
            "React Developer",
            "Python Developer",
            "AI / ML Engineer",
            "DevOps Engineer",
            "Mobile Developer",
            "Data Engineer",
            "Node.js Developer",
            "Cloud Architect",
            "UI/UX Engineer",
          ].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setGoal(s + " roles, remote preferred")}
              className="px-3 py-1 rounded-full text-xs font-medium transition-all border"
              style={{
                background: goal.startsWith(s) ? "#f24a28" : "#f8fafc",
                color: goal.startsWith(s) ? "#fff" : "#475569",
                borderColor: goal.startsWith(s) ? "#f24a28" : "#e2e8f0",
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* result count */}
      <div className="rounded-xl px-4 py-3 space-y-2" style={{ background: "#f8fafc", border: "2px solid #e2e8f0" }}>
        <div className="flex justify-between items-center">
          <label className="text-xs font-bold text-gray-700 uppercase tracking-widest">
            Results
          </label>
          <span className="text-sm font-bold font-mono" style={{ color: "#f24a28" }}>{maxJobs} jobs</span>
        </div>
        <input
          type="range" min={3} max={20} value={maxJobs}
          onChange={(e) => setMax(+e.target.value)}
          className="w-full"
        />
        <div className="flex justify-between text-xs font-mono text-gray-400">
          <span>3</span><span>20</span>
        </div>
      </div>

      <div className="border-t border-gray-100" />

      {/* submit */}
      <button
        type="submit"
        disabled={!ready || loading}
        className="w-full py-4 rounded-xl text-[15px] font-bold tracking-tight transition-all duration-200"
        style={ready && !loading
          ? { background: "#f24a28", color: "#fff", boxShadow: "0 4px 20px rgba(242,74,40,0.35)" }
          : { background: "#f1f5f9", color: "#94a3b8", cursor: "not-allowed", border: "1px solid #e2e8f0" }
        }
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2.5">
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Running agent…
          </span>
        ) : "Find my jobs →"}
      </button>
    </form>
  );
}
