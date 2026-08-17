from typing import Dict, Any
import logging

from app.agent.graph import get_graph

logger = logging.getLogger(__name__)


def run_jobhunt_pipeline(resume_text: str, goal: str, max_jobs: int = 8) -> Dict[str, Any]:
    graph = get_graph()

    final_state = graph.invoke({
        "resume_text": resume_text,
        "user_goal": goal,
        "max_jobs": max_jobs,
        "messages": [],
    })

    return {
        "resume_analysis": final_state.get("resume_analysis", {}),
        "ranked_jobs": final_state.get("ranked_jobs", []),
        "cover_letters": final_state.get("cover_letters", []),
        "final_report": final_state.get("final_report", ""),
        "messages": final_state.get("messages", []),
        "error": final_state.get("error"),
    }
