from typing import List
import logging
import httpx

from app.models.schemas import JobResult
from app.core.config import get_settings

logger = logging.getLogger(__name__)


def search_jobs(query: str, max_results: int = 10) -> List[JobResult]:
    settings = get_settings()

    if settings.adzuna_app_id and settings.adzuna_app_key:
        try:
            jobs = _adzuna(query, max_results, settings)
            if jobs:
                return jobs
        except Exception as e:
            logger.error(f"Adzuna failed: {e}")

    if settings.tavily_api_key and not settings.tavily_api_key.startswith("tvly-your"):
        try:
            jobs = _tavily(query, max_results, settings)
            if jobs:
                return jobs
        except Exception as e:
            logger.error(f"Tavily failed: {e}")

    logger.info("No API keys — using mock data")
    return _mock()


def _adzuna(query: str, max_results: int, settings) -> List[JobResult]:
    resp = httpx.get(
        "https://api.adzuna.com/v1/api/jobs/us/search/1",
        params={
            "app_id": settings.adzuna_app_id,
            "app_key": settings.adzuna_app_key,
            "results_per_page": min(max_results, 20),
            "what": query,
            "content-type": "application/json",
        },
        timeout=10,
    )
    resp.raise_for_status()

    jobs = []
    for item in resp.json().get("results", []):
        sal_min = item.get("salary_min")
        sal_max = item.get("salary_max")
        salary = None
        if sal_min and sal_max:
            salary = f"${int(sal_min):,} – ${int(sal_max):,}"
        elif sal_min:
            salary = f"${int(sal_min):,}+"

        area = item.get("location", {}).get("area", [])
        location = ", ".join(area[-2:]) if area else "United States"

        jobs.append(JobResult(
            title=item.get("title", "Unknown")[:120],
            company=item.get("company", {}).get("display_name", "Unknown"),
            location=location,
            url=item.get("redirect_url"),
            description=(item.get("description") or "")[:900],
            salary=salary,
        ))
    return jobs


def _tavily(query: str, max_results: int, settings) -> List[JobResult]:
    from tavily import TavilyClient
    response = TavilyClient(api_key=settings.tavily_api_key).search(
        query=f"{query} job openings hiring",
        search_depth="basic",
        max_results=max_results,
    )
    return [
        JobResult(
            title=r.get("title", "Unknown")[:120],
            company=_domain_to_company(r.get("url", "")),
            location="Remote / Various",
            url=r.get("url"),
            description=r.get("content", "")[:900],
        )
        for r in response.get("results", [])
    ]


def _domain_to_company(url: str) -> str:
    try:
        return url.split("/")[2].replace("www.", "").split(".")[0].title()
    except Exception:
        return "Unknown"


def _mock() -> List[JobResult]:
    return [
        JobResult(title="Senior Full Stack Engineer", company="Anthropic", location="Remote",
                  url="https://www.anthropic.com/careers",
                  description="Build agentic systems using Python, React, TypeScript. LLMs and distributed systems experience a plus."),
        JobResult(title="Full Stack Developer – AI Products", company="OpenAI", location="San Francisco / Remote",
                  url="https://openai.com/careers",
                  description="Ship products on top of frontier models. Strong TypeScript, Python, Next.js required."),
        JobResult(title="AI Software Engineer", company="Perplexity", location="Remote",
                  url="https://www.perplexity.ai/careers",
                  description="Build search and agent experiences with React and Python."),
        JobResult(title="Backend Engineer – Agent Platforms", company="LangChain", location="Remote",
                  url="https://www.langchain.com/careers",
                  description="Production agent infrastructure. Python, FastAPI, PostgreSQL."),
        JobResult(title="Full Stack Engineer", company="Vercel", location="Remote",
                  url="https://vercel.com/careers",
                  description="Work on Next.js and AI SDK. React + TypeScript, edge computing knowledge a plus."),
        JobResult(title="Software Engineer, Infrastructure", company="xAI", location="Bay Area / Remote",
                  url="https://x.ai/careers",
                  description="Large-scale inference systems. Strong Python and cloud background."),
        JobResult(title="Senior Frontend Engineer", company="Linear", location="Remote",
                  url="https://linear.app/careers",
                  description="React, TypeScript, modern design systems. Performance-obsessed team."),
        JobResult(title="Python Backend Developer", company="Supabase", location="Remote",
                  url="https://supabase.com/careers",
                  description="Open-source backend tooling. PostgreSQL, Python, FastAPI, real-time systems."),
    ]
