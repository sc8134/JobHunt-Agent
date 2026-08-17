from typing import TypedDict, List, Optional


class AgentState(TypedDict, total=False):
    resume_text: str
    user_goal: str
    max_jobs: int

    resume_analysis: dict
    raw_jobs: List[dict]
    ranked_jobs: List[dict]

    cover_letters: List[dict]
    final_report: str
    messages: List[str]

    error: Optional[str]
