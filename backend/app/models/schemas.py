from pydantic import BaseModel, Field
from typing import List, Optional
from enum import Enum


class JobFitScore(str, Enum):
    EXCELLENT = "excellent"
    GOOD      = "good"
    FAIR      = "fair"
    POOR      = "poor"


class JobResult(BaseModel):
    title:            str
    company:          str
    location:         str
    url:              Optional[str]   = None
    description:      str             = ""
    salary:           Optional[str]   = None
    fit_score:        Optional[JobFitScore] = None
    fit_reason:       Optional[str]   = None
    match_percentage: Optional[int]   = Field(None, ge=0, le=100)
    matched_skills:   List[str]       = []
    missing_skills:   List[str]       = []


class ResumeAnalysis(BaseModel):
    skills:           List[str]        = []
    experience_years: Optional[float]  = None
    summary:          str              = ""
    key_strengths:    List[str]        = []
    target_roles:     List[str]        = []
    companies:        List[str]        = []


class CoverLetter(BaseModel):
    job_title:   str
    company:     str
    content:     str
    key_points:  List[str] = []


class AgentState(BaseModel):
    """Shared state that flows through the LangGraph."""
    resume_text:     str                       = ""
    user_goal:       str                       = ""
    resume_analysis: Optional[ResumeAnalysis]  = None
    raw_jobs:        List[JobResult]           = []
    ranked_jobs:     List[JobResult]           = []
    cover_letters:   List[CoverLetter]         = []
    final_report:    str                       = ""
    messages:        List[str]                 = []
    error:           Optional[str]             = None


class JobSearchRequest(BaseModel):
    resume_text: str = Field(..., min_length=50)
    goal:        str = Field(..., min_length=10,
                             description="e.g. Remote Full Stack roles in AI companies")
    max_jobs:    int = Field(8, ge=3, le=20)


class JobSearchResponse(BaseModel):
    success:         bool
    ranked_jobs:     List[JobResult]          = []
    cover_letters:   List[CoverLetter]        = []
    resume_analysis: Optional[ResumeAnalysis] = None
    messages:        List[str]                = []
    final_report:    str                      = ""
    error:           Optional[str]            = None
