"use client";

import { useState } from "react";

export function Report({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-[0_2px_8px_rgba(0,0,0,0.06),0_8px_32px_rgba(0,0,0,0.06)] overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100 bg-gradient-to-r from-sky-50 to-white">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-sky-100 border border-sky-200 flex items-center justify-center">
            <svg className="w-3.5 h-3.5 text-sky-600" fill="none" viewBox="0 0 16 16">
              <path d="M2 4h12M2 8h8M2 12h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
          <span className="text-[13px] font-semibold text-stone-700">Search Report</span>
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
                <rect x="5" y="5" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
                <path d="M3 11V3h8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Copy
            </>
          )}
        </button>
      </div>
      <pre className="px-6 py-5 text-[13px] text-stone-700 whitespace-pre-wrap font-sans leading-[1.75]">
        {text}
      </pre>
    </div>
  );
}
