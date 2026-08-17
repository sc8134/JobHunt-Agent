"use client";

interface Props {
  messages: string[];
  loading: boolean;
}

const steps = ["Parsing resume", "Searching listings", "Ranking semantically", "Writing cover letters"];

export function RunLog({ messages, loading }: Props) {
  const items = loading && messages.length === 0 ? steps : messages;

  return (
    <div className="flex flex-wrap gap-x-6 gap-y-2">
      {items.map((msg, i) => {
        const done   = !loading || i < messages.length;
        const active = loading && i === messages.length;
        return (
          <div key={i} className="flex items-center gap-1.5">
            {active ? (
              <span className="w-3.5 h-3.5 border-2 border-sky-200 border-t-sky-500 rounded-full animate-spin shrink-0" />
            ) : (
              <span className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                done
                  ? "bg-sky-500 border-sky-500 text-white"
                  : "bg-white border-stone-300"
              }`}>
                {done && <svg className="w-2 h-2" fill="none" viewBox="0 0 8 8"><path d="M1 4l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
              </span>
            )}
            <span className={`text-[12px] font-medium ${done ? "text-stone-700" : "text-stone-400"}`}>
              {msg}
            </span>
          </div>
        );
      })}
      {loading && messages.length === 0 && (
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 border-2 border-sky-200 border-t-sky-500 rounded-full animate-spin" />
          <span className="text-[12px] font-medium text-stone-500">Agent working…</span>
        </div>
      )}
    </div>
  );
}
