import logging
from app.agent.state import AgentState
from app.core.nlp import analyze_resume, rank_jobs
from app.tools.search import search_jobs
from app.tools.templates import generate_cover_letter, generate_final_report

logger = logging.getLogger(__name__)


def node_analyze_resume(state: AgentState) -> dict:
    logger.info("[agent] analyzing resume")
    try:
        analysis = analyze_resume(state["resume_text"])
        return {
            "resume_analysis": analysis,
            "messages": state.get("messages", []) + [
                f"Resume parsed — {len(analysis.get('skills', []))} skills found: "
                f"{', '.join(analysis.get('skills', [])[:6])}"
            ],
        }
    except Exception as e:
        logger.error(f"[agent] resume analysis failed: {e}")
        return {"error": str(e)}


def node_search_jobs(state: AgentState) -> dict:
    if state.get("error"):
        return {}
    logger.info("[agent] searching jobs")
    try:
        skills = state.get("resume_analysis", {}).get("skills", [])[:4]
        query = f"{state.get('user_goal', 'software engineer')} {' '.join(skills)}"
        jobs = search_jobs(query, max_results=15)
        return {
            "raw_jobs": [j.model_dump() for j in jobs],
            "messages": state.get("messages", []) + [
                f"Searched '{query}' — {len(jobs)} listings found"
            ],
        }
    except Exception as e:
        logger.error(f"[agent] job search failed: {e}")
        return {"error": str(e)}


def node_rank_jobs(state: AgentState) -> dict:
    if state.get("error"):
        return {}
    logger.info("[agent] ranking jobs")
    try:
        ranked = rank_jobs(
            state["resume_text"],
            state.get("raw_jobs", []),
            top_k=state.get("max_jobs", 8),
        )
        top = ranked[0] if ranked else {}
        return {
            "ranked_jobs": ranked,
            "messages": state.get("messages", []) + [
                f"Ranked {len(ranked)} jobs — top: "
                f"{top.get('title')} @ {top.get('company')} ({top.get('match_percentage')}%)"
            ],
        }
    except Exception as e:
        logger.error(f"[agent] ranking failed: {e}")
        return {"error": str(e)}


def node_generate_cover_letters(state: AgentState) -> dict:
    if state.get("error"):
        return {}
    logger.info("[agent] generating cover letters")
    try:
        letters = [
            generate_cover_letter(state.get("resume_analysis", {}), job)
            for job in state.get("ranked_jobs", [])[:3]
        ]
        return {
            "cover_letters": letters,
            "messages": state.get("messages", []) + [
                f"{len(letters)} cover letters generated"
            ],
        }
    except Exception as e:
        logger.error(f"[agent] cover letters failed: {e}")
        return {"error": str(e)}


def node_generate_report(state: AgentState) -> dict:
    logger.info("[agent] generating report")
    if state.get("error"):
        return {
            "final_report": f"Pipeline error: {state.get('error')}",
            "messages": state.get("messages", []) + ["Pipeline hit an error."],
        }
    try:
        report = generate_final_report(
            state.get("user_goal", ""),
            state.get("ranked_jobs", []),
            state.get("resume_analysis", {}),
        )
        return {
            "final_report": report,
            "messages": state.get("messages", []) + ["Report ready"],
        }
    except Exception as e:
        return {
            "final_report": f"Could not generate report: {e}",
            "messages": state.get("messages", []) + [f"Report error: {e}"],
        }
