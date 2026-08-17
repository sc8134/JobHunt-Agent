from langgraph.graph import StateGraph, END
from app.agent.state import AgentState
import logging

logger = logging.getLogger(__name__)


def _should_continue(state: AgentState) -> str:
    return "generate_report" if state.get("error") else "continue"


def build_graph():
    from app.agent.nodes import (
        node_analyze_resume,
        node_search_jobs,
        node_rank_jobs,
        node_generate_cover_letters,
        node_generate_report,
    )

    g = StateGraph(AgentState)
    g.add_node("analyze_resume", node_analyze_resume)
    g.add_node("search_jobs", node_search_jobs)
    g.add_node("rank_jobs", node_rank_jobs)
    g.add_node("generate_cover_letters", node_generate_cover_letters)
    g.add_node("generate_report", node_generate_report)

    g.set_entry_point("analyze_resume")

    for src, nxt in [
        ("analyze_resume", "search_jobs"),
        ("search_jobs", "rank_jobs"),
        ("rank_jobs", "generate_cover_letters"),
    ]:
        g.add_conditional_edges(src, _should_continue, {
            "continue": nxt,
            "generate_report": "generate_report",
        })

    g.add_edge("generate_cover_letters", "generate_report")
    g.add_edge("generate_report", END)

    return g.compile()


_graph = None


def get_graph():
    global _graph
    if _graph is None:
        logger.info("compiling agent graph")
        _graph = build_graph()
    return _graph
