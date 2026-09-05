"use client";

import { useState, useMemo } from "react";

interface Props {
  text: string;
}

// ── Parsing helpers ────────────────────────────────────────────────────────────

interface Section {
  heading: string;
  lines: string[];
}

function parseReport(raw: string): Section[] {
  const sections: Section[] = [];
  let current: Section | null = null;

  for (const raw_line of raw.split("\n")) {
    const line = raw_line.trimEnd();

    // Section heading: starts with ── or ═══
    if (/^[═─]{2,}/.test(line)) {
      // Extract the heading text between the decorators
      const heading = line.replace(/^[═─\s]+|[═─\s]+$/g, "").trim();
      if (heading) {
        current = { heading, lines: [] };
        sections.push(current);
      }
      continue;
    }

    if (current) {
      // Skip pure separator or empty lines at the start of a section
      if (line.trim() || current.lines.length > 0) {
        current.lines.push(line);
      }
    }
  }

  // Trim trailing blank lines from each section
  for (const sec of sections) {
    while (sec.lines.length && !sec.lines[sec.lines.length - 1].trim()) {
      sec.lines.pop();
    }
  }

  return sections.filter((s) => s.lines.length > 0);
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function SectionIcon({ heading }: { heading: string }) {
  const h = heading.toLowerCase();
  if (h.includes("snapshot"))  return <SnapshotIcon />;
  if (h.includes("overview"))  return <OverviewIcon />;
  if (h.includes("pick"))      return <PicksIcon />;
  if (h.includes("salary"))    return <SalaryIcon />;
  if (h.includes("gap"))       return <GapIcon />;
  if (h.includes("fit"))       return <FitIcon />;
  if (h.includes("next") || h.includes("step")) return <StepsIcon />;
  return <DefaultIcon />;
}

const iconCls = "w-3.5 h-3.5";

function SnapshotIcon() {
  return (
    <svg className={iconCls} fill="none" viewBox="0 0 16 16">
      <circle cx="8" cy="6" r="3" stroke="currentColor" strokeWidth="1.4" />
      <path d="M2 14c0-3.3 2.7-5 6-5s6 1.7 6 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
function OverviewIcon() {
  return (
    <svg className={iconCls} fill="none" viewBox="0 0 16 16">
      <rect x="2" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4" />
      <rect x="9" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4" />
      <rect x="2" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4" />
      <rect x="9" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
function PicksIcon() {
  return (
    <svg className={iconCls} fill="none" viewBox="0 0 16 16">
      <path d="M8 2l1.8 3.6L14 6.3l-3 2.9.7 4.1L8 11.1l-3.7 2.2.7-4.1-3-2.9 4.2-.7z"
            stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}
function SalaryIcon() {
  return (
    <svg className={iconCls} fill="none" viewBox="0 0 16 16">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8 4v1m0 6v1M6 6.5h2.5a1 1 0 010 2h-1a1 1 0 000 2H10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
function GapIcon() {
  return (
    <svg className={iconCls} fill="none" viewBox="0 0 16 16">
      <path d="M8 3v5l3 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
function FitIcon() {
  return (
    <svg className={iconCls} fill="none" viewBox="0 0 16 16">
      <path d="M3 8l3 3 7-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function StepsIcon() {
  return (
    <svg className={iconCls} fill="none" viewBox="0 0 16 16">
      <path d="M2 12h3M7 9h3M12 6h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M5 12V6M10 9V4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
function DefaultIcon() {
  return (
    <svg className={iconCls} fill="none" viewBox="0 0 16 16">
      <path d="M2 5h12M2 8h8M2 11h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

// Render a single line of report content with smart formatting.
function ReportLine({ line }: { line: string }) {
  const trimmed = line.trim();
  if (!trimmed) return <div className="h-1" />;

  // Numbered step: "  1. ..." or "  1) ..."
  const numMatch = trimmed.match(/^(\d+)[.)]\s+(.+)/);
  if (numMatch) {
    return (
      <div className="flex gap-2.5 items-start py-0.5">
        <span className="mt-0.5 w-5 h-5 rounded-full bg-sky-100 text-sky-700 text-[10px] font-bold flex items-center justify-center shrink-0">
          {numMatch[1]}
        </span>
        <span className="text-[13px] text-stone-700 leading-relaxed">{numMatch[2]}</span>
      </div>
    );
  }

  // Bullet: "  • ..."
  const bulletMatch = trimmed.match(/^[•\-]\s+(.+)/);
  if (bulletMatch) {
    return (
      <div className="flex gap-2 items-start py-0.5">
        <span className="mt-[6px] w-1.5 h-1.5 rounded-full bg-coral-400 shrink-0" />
        <span className="text-[13px] text-stone-700 leading-relaxed">{bulletMatch[1]}</span>
      </div>
    );
  }

  // Key-value pair: "  Label : Value"
  const kvMatch = trimmed.match(/^([^:]{2,25})\s*:\s+(.+)/);
  if (kvMatch) {
    return (
      <div className="flex gap-2 py-0.5 text-[13px]">
        <span className="font-medium text-stone-500 w-28 shrink-0">{kvMatch[1]}</span>
        <span className="text-stone-800 leading-relaxed">{kvMatch[2]}</span>
      </div>
    );
  }

  // Check/cross lines
  if (trimmed.startsWith("✓")) {
    return (
      <div className="flex gap-2 items-start py-0.5">
        <span className="text-emerald-500 font-bold text-[13px] shrink-0">✓</span>
        <span className="text-[13px] text-stone-700 leading-relaxed">{trimmed.slice(1).trim()}</span>
      </div>
    );
  }
  if (trimmed.startsWith("~")) {
    return (
      <div className="flex gap-2 items-start py-0.5">
        <span className="text-amber-500 font-bold text-[13px] shrink-0">~</span>
        <span className="text-[13px] text-stone-700 leading-relaxed">{trimmed.slice(1).trim()}</span>
      </div>
    );
  }
  if (trimmed.startsWith("✗")) {
    return (
      <div className="flex gap-2 items-start py-0.5">
        <span className="text-coral-500 font-bold text-[13px] shrink-0">✗</span>
        <span className="text-[13px] text-stone-700 leading-relaxed">{trimmed.slice(1).trim()}</span>
      </div>
    );
  }

  return <p className="text-[13px] text-stone-700 leading-relaxed py-0.5">{trimmed}</p>;
}

// ── Main component ─────────────────────────────────────────────────────────────

export function Report({ text }: Props) {
  const [copied, setCopied] = useState(false);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  const sections = useMemo(() => parseReport(text), [text]);

  function copy() {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  function toggle(heading: string) {
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(heading) ? next.delete(heading) : next.add(heading);
      return next;
    });
  }

  // Fallback: if parsing yields nothing, render raw text.
  if (sections.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200 shadow-card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100">
          <span className="text-[13px] font-semibold text-stone-700">Search Report</span>
          <button onClick={copy} className="text-[12px] font-medium text-stone-500 hover:text-sky-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-sky-50">
            {copied ? "✓ Copied" : "Copy"}
          </button>
        </div>
        <pre className="px-6 py-5 text-[13px] text-stone-700 whitespace-pre-wrap font-sans leading-[1.75]">{text}</pre>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100 bg-gradient-to-r from-sky-50 to-white">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-sky-100 border border-sky-200 flex items-center justify-center text-sky-600">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 16 16">
              <path d="M2 4h12M2 8h8M2 12h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <span className="text-[13px] font-semibold text-stone-700">Search Report</span>
          <span className="text-[11px] font-mono text-stone-400 bg-stone-100 px-2 py-0.5 rounded-full">
            {sections.length} sections
          </span>
        </div>
        <button
          onClick={copy}
          className="flex items-center gap-1.5 text-[12px] font-medium text-stone-500 hover:text-sky-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-sky-50"
        >
          {copied ? (
            <><span className="text-emerald-500">✓</span> Copied</>
          ) : (
            <>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 16 16">
                <rect x="5" y="5" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
                <path d="M3 11V3h8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Copy
            </>
          )}
        </button>
      </div>

      {/* Sections */}
      <div className="divide-y divide-stone-100">
        {sections.map((sec) => {
          const open = !collapsed.has(sec.heading);
          return (
            <div key={sec.heading}>
              {/* Section header row */}
              <button
                onClick={() => toggle(sec.heading)}
                className="w-full flex items-center justify-between px-5 py-3 hover:bg-stone-50 transition-colors text-left"
              >
                <div className="flex items-center gap-2.5 text-stone-600">
                  <SectionIcon heading={sec.heading} />
                  <span className="text-[12px] font-semibold uppercase tracking-wider">
                    {sec.heading}
                  </span>
                </div>
                <svg
                  className={`w-3.5 h-3.5 text-stone-400 transition-transform ${open ? "rotate-180" : ""}`}
                  fill="none" viewBox="0 0 16 16"
                >
                  <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              {/* Section body */}
              {open && (
                <div className="px-5 pb-4 pt-1 space-y-0.5">
                  {sec.lines.map((line, i) => (
                    <ReportLine key={i} line={line} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
