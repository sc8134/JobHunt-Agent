export type JobFitScore = "excellent" | "good" | "fair" | "poor";

export interface JobResult {
  title: string;
  company: string;
  location: string;
  url?: string;
  description: string;
  salary?: string;
  fit_score?: JobFitScore;
  fit_reason?: string;
  match_percentage?: number;
}

export interface CoverLetter {
  job_title: string;
  company: string;
  content: string;
  key_points: string[];
}

export interface ResumeAnalysis {
  skills: string[];
  experience_years?: number;
  summary: string;
  key_strengths: string[];
  target_roles: string[];
}

export interface JobSearchResponse {
  success: boolean;
  ranked_jobs: JobResult[];
  cover_letters: CoverLetter[];
  final_report: string;
  error?: string;
}

export interface AgentMessage {
  text: string;
  timestamp: number;
}
