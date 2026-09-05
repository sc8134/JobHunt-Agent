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
        skill_preview = ", ".join(analysis.get("skills", [])[:8])
        exp = analysis.get("experience_years")
        exp_str = f" · {int(exp)}+ yrs exp" if exp else ""
        return {
            "resume_analysis": analysis,
            "messages": state.get("messages", []) + [
                f"Resume parsed — {len(analysis.get('skills', []))} skills detected{exp_str}: {skill_preview}"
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
        analysis = state.get("resume_analysis", {})

        # Use top 6 skills (up from 4) and inferred roles to build a richer query.
        skills = analysis.get("skills", [])[:6]
        target_roles = analysis.get("target_roles", [])
        role_hint = target_roles[0] if target_roles else ""

        base_goal = state.get("user_goal", "software engineer")
        skill_str = " ".join(skills)

        # Compose: user goal + top role inference + skills
        query = f"{base_goal} {role_hint} {skill_str}".strip()

        # Fetch more raw candidates than needed so ranking can select the best.
        fetch_count = min(25, (state.get("max_jobs", 8) or 8) + 12)
        jobs = search_jobs(query, max_results=fetch_count)

        return {
            "raw_jobs": [j.model_dump() for j in jobs],
            "messages": state.get("messages", []) + [
                f"Searched '{base_goal}' — {len(jobs)} listings fetched"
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
        excellent = sum(1 for j in ranked if j.get("fit_score") == "excellent")
        return {
            "ranked_jobs": ranked,
            "messages": state.get("messages", []) + [
                f"Ranked {len(ranked)} jobs — "
                f"best: {top.get('title')} @ {top.get('company')} ({top.get('match_percentage')}%) · "
                f"{excellent} excellent match{'es' if excellent != 1 else ''}"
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
        # Generate letters for all ranked jobs (not just top 3) so the UI can
        # show a letter for any card the user expands.
        letters = [
            generate_cover_letter(state.get("resume_analysis", {}), job)
            for job in state.get("ranked_jobs", [])
        ]
        return {
            "cover_letters": letters,
            "messages": state.get("messages", []) + [
                f"{len(letters)} personalised cover letter{'s' if len(letters) != 1 else ''} written"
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
            "messages": state.get("messages", []) + ["Pipeline hit an error — see report for details."],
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
