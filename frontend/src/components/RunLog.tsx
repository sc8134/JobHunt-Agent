"use client";

interface Props {
  messages: string[];
  loading: boolean;
}

// The four logical phases the backend always emits in order.
const PHASES = [
  "Resume parsed",
  "listings fetched",
  "Ranked",
  "cover letter",
];

function phaseIndex(msg: string): number {
  const lower = msg.toLowerCase();
  if (lower.includes("resume parsed") || lower.includes("skills detected")) return 0;
  if (lower.includes("listings fetched") || lower.includes("searched"))      return 1;
  if (lower.includes("ranked"))                                               return 2;
  if (lower.includes("cover letter") || lower.includes("letters written"))   return 3;
  return -1;
}

export function RunLog({ messages, loading }: Props) {
  // Which phase index has been reached so far?
  const reached = messages.reduce<number>((max, m) => {
    const idx = phaseIndex(m);
    return idx > max ? idx : max;
  }, -1);

  // During loading show phase pills; after loading show the actual messages.
  if (loading || messages.length === 0) {
    return (
      <div className="flex flex-wrap gap-x-5 gap-y-2 items-center">
        {PHASES.map((label, i) => {
          const done   = i <= reached;
          const active = loading && i === reached + 1;
          return (
            <div key={i} className="flex items-center gap-1.5">
              {active ? (
                <span className="w-3.5 h-3.5 border-2 border-sky-200 border-t-sky-500 rounded-full animate-spin shrink-0" />
              ) : (
                <span
                  className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-all ${
                    done
                      ? "bg-sky-500 border-sky-500 text-white"
                      : "bg-white border-stone-300"
                  }`}
                >
                  {done && (
                    <svg className="w-2 h-2" fill="none" viewBox="0 0 8 8">
                      <path d="M1 4l2 2 4-4" stroke="currentColor" strokeWidth="1.5"
                            strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
              )}
              <span className={`text-[12px] font-medium transition-colors ${
                done || active ? "text-stone-700" : "text-stone-400"
              }`}>
                {label}
              </span>
            </div>
          );
        })}

        {/* Pulse indicator while running */}
        {loading && (
          <span className="ml-1 flex items-center gap-1 text-[11px] font-mono text-sky-600">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
            working…
          </span>
        )}
      </div>
    );
  }

  // Results view — show real backend messages as a compact timeline.
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2 items-center">
      {messages.map((msg, i) => (
        <div key={i} className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-full bg-sky-500 border border-sky-500 text-white flex items-center justify-center shrink-0">
            <svg className="w-2 h-2" fill="none" viewBox="0 0 8 8">
              <path d="M1 4l2 2 4-4" stroke="currentColor" strokeWidth="1.5"
                    strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="text-[12px] font-medium text-stone-700">{msg}</span>
        </div>
      ))}
    </div>
  );
}
