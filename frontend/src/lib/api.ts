import type { JobSearchResponse } from "@/types";

const BASE = "/api/backend";

export async function searchJobsText(
  resumeText: string,
  goal: string,
  maxJobs: number = 8
): Promise<JobSearchResponse> {
  const res = await fetch(`${BASE}/search`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      resume_text: resumeText,
      goal,
      max_jobs: maxJobs,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail ?? "Search failed");
  }

  return res.json();
}

export async function searchJobsWithPDF(
  file: File,
  goal: string,
  maxJobs: number = 8
): Promise<JobSearchResponse> {
  const form = new FormData();
  form.append("file", file);
  form.append("goal", goal);
  form.append("max_jobs", String(maxJobs));

  const res = await fetch(`${BASE}/search-with-resume`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail ?? "Upload failed");
  }

  return res.json();
}

export async function checkHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${BASE}/health`);
    return res.ok;
  } catch {
    return false;
  }
}
